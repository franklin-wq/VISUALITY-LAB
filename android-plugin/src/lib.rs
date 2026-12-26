// DRAFT (not compiled or tested): bridges the web app to the Kotlin plugin.
use serde::{Deserialize, Serialize};
use tauri::{plugin::{Builder, PluginHandle, TauriPlugin}, Manager, Runtime, AppHandle, State};

pub struct Visuality<R: Runtime>(PluginHandle<R>);

#[derive(Serialize, Deserialize)] #[serde(rename_all = "camelCase")]
struct AdArgs { user_id: String }
#[derive(Serialize, Deserialize)] #[serde(rename_all = "camelCase")]
struct BuyArgs { product_id: String, user_id: String }
#[derive(Serialize, Deserialize)]
struct ProductsArgs { ids: Vec<String> }

#[tauri::command]
async fn show_rewarded_ad<R: Runtime>(_app: AppHandle<R>, st: State<'_, Visuality<R>>, user_id: String) -> Result<serde_json::Value, String> {
    st.0.run_mobile_plugin("showRewardedAd", AdArgs { user_id }).map_err(|e| e.to_string())
}
#[tauri::command]
async fn buy_product<R: Runtime>(_app: AppHandle<R>, st: State<'_, Visuality<R>>, product_id: String, user_id: String) -> Result<serde_json::Value, String> {
    st.0.run_mobile_plugin("buyProduct", BuyArgs { product_id, user_id }).map_err(|e| e.to_string())
}
#[tauri::command]
async fn get_products<R: Runtime>(_app: AppHandle<R>, st: State<'_, Visuality<R>>, ids: Vec<String>) -> Result<serde_json::Value, String> {
    st.0.run_mobile_plugin("getProducts", ProductsArgs { ids }).map_err(|e| e.to_string())
}

pub fn init<R: Runtime>() -> TauriPlugin<R> {
    Builder::new("visuality")
        .invoke_handler(tauri::generate_handler![show_rewarded_ad, buy_product, get_products])
        .setup(|app, api| {
            #[cfg(target_os = "android")]
            { let h = api.register_android_plugin("com.visuality.lab", "VisualityPlugin")?; app.manage(Visuality(h)); }
            #[cfg(not(target_os = "android"))]
            { let _ = (app, api); }
            Ok(())
        })
        .build()
}
