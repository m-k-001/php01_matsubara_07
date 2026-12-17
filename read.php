<?php

if (file_exists('data.json')) {
    $list = json_decode(file_get_contents('data.json'), true);
} else {
    $list = [];
}

// var_dump($list);

?>

<!DOCTYPE html>
<html lang="ja">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="preconnect" href="https://googleapis.com">
    <link rel="preconnect" href="https://gstatic.com" crossorigin>
    <link
        href="https://googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&family=Noto+Serif+JP:wght@400;700&display=swap"
        rel="stylesheet">
    <link href="https://googleapis.com/css2?family=Dela+Gothic+One&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="./css/reset.css">
    <link rel="stylesheet" href="./css/style.css">
    <title>php01</title>

    <!-- 辞書（Import Map）を設定してJS側の読み込みエラーを防ぐ -->
    <script type="importmap">
        {
        "imports": {
          "three":  "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js"
        }
      }
    </script>

</head>

<body>


        <div class="logo">
            <img src="./img/logo.png" alt="">
            <h2>心が動いた瞬間を ５秒動画で記録</h2>
        </div>


    <div class="video-grid">
        <?php foreach (array_reverse($list) as $item):?>
            <div class="video-grid-card">
                <video controls playsinline preload="metadata"
                    src="<?= htmlspecialchars($item['video'], ENT_QUOTES, 'UTF-8') ?>" ></video>
                <p><?= htmlspecialchars($item["created_at"], ENT_QUOTES, 'UTF-8') ?></p>
                <form action="delete.php" method="POST" onsubmit="return confirm('本当に削除しますか？')";>
                    <input type="hidden" name="id" value="<?= htmlspecialchars($item['id'], ENT_QUOTES, 'UTF-8') ?>">
                    <button type="submit">削除</button>
                </form>
            </div>
       <?php endforeach; ?>
    </div>

    <div class="video-retop">
        <a  href="index.php">TOP画面に戻る</a>
    </div>

</body>

</html>