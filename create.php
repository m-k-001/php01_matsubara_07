<?php

header('Content-Type: application/json; charset=UTF-8');

$starNumber = $_POST["starNumber"];
$memoText = $_POST["memoText"];

if(!(isset($_FILES['video']) && $_FILES['video']['error'] === UPLOAD_ERR_OK)){
    echo json_encode(['status' => 'error', 'message' => '動画の受信に失敗しました']);
    exit;
}

// 動画ファイルの保存（uploads/ フォルダへ移動）
// 拡張子を取り出す
$ext = pathinfo($_FILES['video']['name'], PATHINFO_EXTENSION);

// 被らないファイル名を作る
$fileName = date('Ymd_His') . '_' . uniqid() . '.' . $ext;

// 保存先のパスを組み立てる
$uploadPath = 'uploads/' . $fileName;

// 一時ファイルを移動する
move_uploaded_file($_FILES['video']['tmp_name'], $uploadPath);


// JSONファイル（data.json）へのデータ追記
// 既存データを読み込む
if(file_exists('data.json')){
    $list = json_decode(file_get_contents('data.json'), true);
}else{
    $list = [];
}

// 新しい1件の連想配列（$newData）を作る
$newData = [
    'video' => $uploadPath,
    'star' => (int)$starNumber,
    'memo' => $memoText,
    'created_at' => date('Y-m-d H:i:s'),
    'id' => uniqid()
    // uniqid()（ユニークアイディー）は、現在の時刻（マイクロ秒＝100万分の1秒単位）をもとに、
    // 「他と絶対に被らない一意の文字列（ID）」を自動生成してくれるPHPの標準関数
];

// $list に追加して data.json に書き込む
$list[] = $newData;
file_put_contents('data.json', json_encode($list, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);

// JS側へ完了のJSONを返す
echo json_encode(['status' => 'success']);

?>