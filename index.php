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

    
    <div id="screen-select">

        <div class="radio-wrap">
            <p>どのくらい心が動いた</p>
            <div class="radio-wrap-item">
                <div>
                    <input id="star-1" type="radio" name="rating" value="1" checked>
                    <label for="star-1">★1</label>
                </div>
                <div>
                    <input id="star-2" type="radio" name="rating" value="2">
                    <label for="star-2">★2</label>
                </div>
                <div>
                    <input id="star-3" type="radio" name="rating" value="3">
                    <label for="star-3">★3</label>
                </div>
                <div>
                    <input id="star-4" type="radio" name="rating" value="4">
                    <label for="star-4">★4</label>
                </div>
                <div>
                    <input id="star-5" type="radio" name="rating" value="5">
                    <label for="star-5">★5</label>
                </div>
            </div>
        </div>
        
        <p>一言メッセージ（24文字まで）</p>
        <input type="text" id="memo-input" maxlength="24" placeholder="今の気持ちは">

        <p>カメラを選択</p>
        <select id="camera-select">
            <option value="">カメラを選択</option>
        </select>

      

        <!-- 「カメラを起動する」ボタン -->
        <button id="to-camera-btn">カメラを起動する</button>

        <a href="read.php">動画一覧</a>


    </div>

    <!-- 撮影・合成画面 -->
    <!-- カメラ映像とポケモンを合成し、指示通りに録画 -->
    <div id="screen-camera">

        <!-- 裏側でカメラ映像を受け取る -->
        <video id="camera-video" playsinline muted autoplay></video>

        <!-- 合成映像を映すメイン画面 -->
        <canvas id="merge-canvas"></canvas>

        <!-- 上に重ねる指示テキスト枠 -->
        <!-- <div id="guide-text"></div> -->

        <!-- 「撮影スタート」ボタン -->
        <button id="start-rec-btn">撮影スタート</button>

    </div>

    <!-- 確認・保存画面 -->
    <!-- 撮れた動画を見返し、スマホに保存 -->
    <div id="screen-result">

        <!-- 完成動画を再生 -->
        <video id="result-video" controls playsinline></video>

        <!-- 保存用のダウンロードリンク -->
        <button id="download-link">動画を保存する</button>

        <!-- 最初に戻る -->
        <button id="retry-btn">最初に戻る</button>

    </div>
    <script src="https://ajax.googleapis.com/ajax/libs/jquery/3.6.0/jquery.min.js"></script>
    <script src="https://unpkg.com/axios/dist/axios.min.js"></script>
    <script type="module" src="./js/main.js"></script>

</body>

</html>