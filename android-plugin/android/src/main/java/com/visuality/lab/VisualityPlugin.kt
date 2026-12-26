package com.visuality.lab

// DRAFT (not compiled or tested). Check every SDK call against the current AppLovin MAX and Play Billing docs.
import android.app.Activity
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import com.android.billingclient.api.*
import com.applovin.mediation.*
import com.applovin.mediation.ads.MaxRewardedAd
import com.applovin.sdk.AppLovinMediationProvider
import com.applovin.sdk.AppLovinSdk
import com.applovin.sdk.AppLovinSdkInitializationConfiguration

@InvokeArg class AdArgs { lateinit var userId: String }
@InvokeArg class BuyArgs { lateinit var productId: String; lateinit var userId: String }
@InvokeArg class ProductsArgs { var ids: List<String> = emptyList() }

@TauriPlugin
class VisualityPlugin(private val activity: Activity) : Plugin(activity) {
    private val MAX_SDK_KEY = "YOUR_APPLOVIN_SDK_KEY"
    private val REWARDED_UNIT = "YOUR_REWARDED_AD_UNIT_ID"

    private var sdkReady = false
    private var pendingAd: Invoke? = null
    private var earned = false
    private var pendingBuy: Invoke? = null

    private val billing: BillingClient by lazy {
        BillingClient.newBuilder(activity)
            .setListener { result, purchases ->
                val inv = pendingBuy ?: return@setListener
                pendingBuy = null
                if (result.responseCode == BillingClient.BillingResponseCode.OK && !purchases.isNullOrEmpty()) {
                    val p = purchases[0]
                    if (p.purchaseState == Purchase.PurchaseState.PURCHASED) inv.resolve(JSObject().put("purchaseToken", p.purchaseToken))
                    else inv.reject("Payment is pending")
                } else if (result.responseCode == BillingClient.BillingResponseCode.USER_CANCELED) inv.reject("cancelled")
                else inv.reject("Purchase failed")
            }
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .build()
    }

    @Command
    fun showRewardedAd(invoke: Invoke) {
        val args = invoke.parseArgs(AdArgs::class.java)
        activity.runOnUiThread {
            if (!sdkReady) {
                val cfg = AppLovinSdkInitializationConfiguration.builder(MAX_SDK_KEY, activity).setMediationProvider(AppLovinMediationProvider.MAX).build()
                AppLovinSdk.getInstance(activity).initialize(cfg) { sdkReady = true; present(invoke, args.userId) }
            } else present(invoke, args.userId)
        }
    }

    private fun present(invoke: Invoke, userId: String) {
        // The reward itself is credited by AppLovin's server callback ({USER_ID}); the app only shows the ad.
        AppLovinSdk.getInstance(activity).userIdentifier = userId
        earned = false; pendingAd = invoke
        val ad = MaxRewardedAd.getInstance(REWARDED_UNIT, activity)
        ad.setListener(object : MaxRewardedAdListener {
            override fun onAdLoaded(a: MaxAd) { ad.showAd(activity) }
            override fun onUserRewarded(a: MaxAd, r: MaxReward) { earned = true }
            override fun onAdHidden(a: MaxAd) { pendingAd?.resolve(JSObject().put("completed", earned)); pendingAd = null }
            override fun onAdLoadFailed(id: String, e: MaxError) { pendingAd?.reject("No ad available right now. Try again soon."); pendingAd = null }
            override fun onAdDisplayFailed(a: MaxAd, e: MaxError) { pendingAd?.reject("Could not show the ad."); pendingAd = null }
            override fun onAdDisplayed(a: MaxAd) {}
            override fun onAdClicked(a: MaxAd) {}
            @Suppress("OVERRIDE_DEPRECATION") override fun onRewardedVideoStarted(a: MaxAd) {}
            @Suppress("OVERRIDE_DEPRECATION") override fun onRewardedVideoCompleted(a: MaxAd) {}
        })
        ad.loadAd()
    }

    private fun withBilling(onReady: () -> Unit, onFail: () -> Unit) {
        if (billing.isReady) return onReady()
        billing.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(r: BillingResult) { if (r.responseCode == BillingClient.BillingResponseCode.OK) onReady() else onFail() }
            override fun onBillingServiceDisconnected() {}
        })
    }

    private fun query(ids: List<String>, cb: (List<ProductDetails>) -> Unit, fail: () -> Unit) {
        val params = QueryProductDetailsParams.newBuilder().setProductList(ids.map {
            QueryProductDetailsParams.Product.newBuilder().setProductId(it).setProductType(BillingClient.ProductType.INAPP).build()
        }).build()
        withBilling({ billing.queryProductDetailsAsync(params) { r, list -> if (r.responseCode == BillingClient.BillingResponseCode.OK) cb(list.productDetailsList) else fail() } }, fail)
    }

    @Command
    fun getProducts(invoke: Invoke) {
        val args = invoke.parseArgs(ProductsArgs::class.java)
        query(args.ids, { list ->
            val o = JSObject()
            list.forEach { o.put(it.productId, it.oneTimePurchaseOfferDetails?.formattedPrice ?: "") }
            invoke.resolve(o)
        }, { invoke.resolve(JSObject()) })
    }

    @Command
    fun buyProduct(invoke: Invoke) {
        val args = invoke.parseArgs(BuyArgs::class.java)
        query(listOf(args.productId), { list ->
            val d = list.firstOrNull() ?: return@query invoke.reject("Product not found")
            pendingBuy = invoke
            val flow = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(listOf(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build()))
                .setObfuscatedAccountId(args.userId)
                .build()
            activity.runOnUiThread { billing.launchBillingFlow(activity, flow) }
        }, { invoke.reject("Store not available") })
    }
}
