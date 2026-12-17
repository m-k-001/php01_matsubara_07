<?php

// 1. ガード処理：削除対象のIDが送られていない、または data.json が存在しない場合は一覧画面へ戻す
if (empty($_POST['id']) || !file_exists('data.json')) {
    header('Location: read.php');
    exit;
}

// 2. フォームからPOST送信された「削除したい動画の固有ID」を受け取る
$targetId = $_POST['id'];

// 3. 保存済みの data.json を読み込み、PHPの配列（連想配列のリスト）に変換する
$list = json_decode(file_get_contents('data.json'), true);

// 4. 削除せずに残すデータだけを新しく溜め込むための空配列を用意する
$newList = [];

// 5. 全データを1件ずつチェックし、削除対象とそれ以外を振り分ける
foreach ($list as $item) {
    if ($item['id'] === $targetId) {
         // 削除対象のIDと一致した場合：uploads/ フォルダ内の動画ファイル本体が存在するか確認して完全削除する
        if (file_exists($item['video'])) {

            unlink($item['video']);
        }
    } else {
         // 削除対象ではない場合：残すデータとして新しい配列（$newList）の後ろに追加する
        $newList[] = $item;
    }
}
// 6. 残すデータだけになった配列をJSON文字列に戻し、data.json に上書き保存する（LOCK_EXで同時書き込み防止）
file_put_contents('data.json', json_encode($newList, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);

// 7. 削除が完了したら、一覧表示画面（read.php）へ自動的に移動する
header('Location: read.php');
exit;
