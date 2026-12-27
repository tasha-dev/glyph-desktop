use tauri_plugin_fs::FsExt;

#[tauri::command]
fn get_cli_file(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let Some(arg) = std::env::args_os()
        .skip(1)
        .find(|a| !a.to_string_lossy().starts_with('-'))
    else {
        return Ok(None);
    };

    let path = std::path::absolute(arg).map_err(|e| e.to_string())?;

    app.fs_scope()
        .allow_file(&path)
        .map_err(|e| e.to_string())?;

    Ok(Some(path.to_string_lossy().into_owned()))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![get_cli_file])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
