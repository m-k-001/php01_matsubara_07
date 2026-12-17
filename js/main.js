// **********************************
// 変数設定とオブジェクト
// ・カメラ映像の受け皿変数
// ・合体映像を映す変数
// ・Canvasに絵を描くための変数
// ・描画ループをあとで止めるための管理番号変数
// ・録画機本体を入れる箱の変数
// ・録画データの破片を溜める空の配列
// ・動画の形式の変数
// ・保存ファイル名の拡張子の変数
// ・撮影の進行状況を覚えておく変数 カウントダウン中のボタン連打を防ぐ鍵
// ・撮影の進行状況を覚えておく変数 setInterval の時計を止めるための管理番号
// -------------------------------------------------------
// ・星の数の変数
// ・メモの文字用変数
// ・星モデルの保管
// ・複製した星を入れる配列
// ・onstop イベント内で作った動画データ
// **********************************


// カメラ映像の受け皿------------------------
const video = document.getElementById("camera-video");
// jQueryで書く場合（必ず [0] を付ける！）
// const video = $("#camera-video")[0];
// jQueryの $("#camera-video") で取得したものは「jQuery専用の箱（jQueryオブジェクト）」に入っているため、
// そのままでは .getContext("2d") や .srcObject、.play() といった
// ブラウザ標準（素のJS）の命令がエラーになって使えない
// -----------------------------------------

// 合体映像を映す画用紙-----------------------------------
const canvas = document.getElementById("merge-canvas");
// const canvas = $("#merge-canvas")[0];上と同じ
// --------------------------------------------

// Canvasに絵を描くための「2Dペン」----------------------------------
const ctx = canvas.getContext("2d");
// ブラウザにもともとある標準命令（Web API）
// --------------------------------------------------

// 描画ループをあとで止めるための管理番号
let animationId = null;
// --------------------------------------------------

// 録画機本体を入れる箱--------------------------------
let mediaRecorder = null;
// -------------------------------------------------

// 録画データの破片を溜める空の配列----------------------
let recordedChunks = [];
//---------------------------------------------------- 

// 動画の形式：video/mp4 または video/webm--------------
let mimeType = "";
// --------------------------------------------------

// 保存ファイル名の拡張子：mp4 または webm-----------------
let fileExt = "";
// --------------------------------------------------

// 撮影の進行状況を覚えておく変数 カウントダウン中のボタン連打を防ぐ鍵-----------------------
let isRecording = false;
// ---------------------------------------------------

// 撮影の進行状況を覚えておく変数 setInterval の時計を止めるための管理番号-----------------
let countdownTimer = null;
// ---------------------------------------------------



// 星の数の変数-----------------
let starNumber = 1;
// ---------------------------------------------------

// メモの文字用変数-----------------
let memoText = "";
// ---------------------------------------------------

// 星モデルの保管-----------------------------------
let baseStarModel = null;
// -----------------------------------------------

// 複製した星を入れる配列-------------------------------
let starList = [];
// ---------------------------------------------------

// onstop イベント内で作った動画データ-----------------
let recordedBlob = null;
// --------------------------------------------------


// three.js***************************************************************************
// --------------------------------------------------
// 外部ライブラリ（Three.js関連）の読み込み
// ----------------------------------------------------

// 3Dを描画するための基本機能（本体）を読み込む
import * as THREE from
    "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

// Blenderなどで作った「GLB / GLTF形式」の3Dモデルを読み込むためのローダーを読み込む
import { GLTFLoader } from
    "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/loaders/GLTFLoader.js";

// HDR（超高画質ライトデータ）を読み込むための専用ローダー
import { HDRLoader } from
    'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/loaders/HDRLoader.js';


// ---------------------------------------------------
// 土台作り（シーン、カメラ、レンダラーの設定）
// -----------------------------------------------------

// 3Dオブジェクトを配置する「世界（劇場）」を作る
const scene = new THREE.Scene();

// 劇場の背景色を設定（0xeeeeee は薄いグレー） 背景色の指定を解除
// scene.background = new THREE.Color(0xeeeeee);

// 視点となる「カメラ」を作る（人間の目に近い遠近感を持つレンズ）
// PerspectiveCamera(視野角, 縦横比, 最も近くに見える距離, 最も遠くまで見える距離)
const camera = new THREE.PerspectiveCamera(
    45,
    640 / 360,
    //   window.innerWidth / window.innerHeight,全画面表示から、640/360に変更
    0.1,
    100
);

// カメラの初期位置を X=3, Y=2, Z=5 （斜め右上・手前）の場所に配置する
camera.position.set(0, 0, 6);

const renderer = new THREE.WebGLRenderer({
    antialias: true,   // 輪郭のギザギザを滑らかにする設定（綺麗に見える）

    //  HTMLにあるキャンバス（スクリーン）を狙い撃ちして3Dを描画する,今回は指定なし
    //   canvas: document.querySelector("#my-3d-screen"), 

    alpha: true,
    preserveDrawingBuffer: true
});

// 背景の透過度を「完全に透明（0）」に設定
renderer.setClearColor(0x000000, 0);

// 描画する画面サイズを、現在のブラウザの画面幅いっぱいに設定する
// renderer.setSize(window.innerWidth, window.innerHeight);下記に変更

renderer.setSize(640, 360);

// スマホや高解像度ディスプレイ（Retinaなど）でも画質がボケないように調整（最大2倍まで）
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1));
// renderer.setPixelRatio(1) にしておくと、録画用Canvas（640×360）とピクセル数が1対1で一致し、ズレが起きません。

// 🌟【リアル化設定①】現実のカメラのレンズを通したような美しい光の階調にする（トーンマッピング）
renderer.toneMapping = THREE.ACESFilmicToneMapping; // 映画のような色合いにする設定
renderer.toneMappingExposure = 1.0;                 // 画面の明るさ（露出）の調整

// 🌟【リアル化設定②】リアルな「影（シャドウ）」を計算するシステムをONにする
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // 影の輪郭をぬるっとボカして綺麗にする


// ---------------------------------------------------
// 照明（ライト）の配置
// -----------------------------------------------------

// ① 環境光（HemisphereLight）：上空と地面の2色から照らし、全体を自然に明るくする
// HemisphereLight(空の色, 地面の色, 光の強さ)
const ambientLight = new THREE.HemisphereLight(
    0xffffff,
    0x444444,
    2
);

scene.add(ambientLight);    // 劇場にライトを追加

// ② 平行光源（DirectionalLight）：太陽の光のように、一方向から並行に照らす（立体感を出す）
// DirectionalLight(光の色, 光の強さ)
const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

// 光の飛んでくる向き（位置）を設定
directionalLight.position.set(3, 5, 3);
scene.add(directionalLight);    // 劇場にライトを追加

// 🌟【リアル化設定②】リアルな「影（シャドウ）」を計算するシステムをONにする
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // 影の輪郭をぬるっとボカして綺麗にする


// 🌟【リアル化設定④】HDR環境マップ（360度写真の光データ）を読み込む
const hdrlLoader = new HDRLoader();
// 無料のHDRファイルをネットから仮で読み込んでいます（後述のステップ2を参照）
hdrlLoader.load(
    "./img/relax_inn_seaview_suite_1k.hdr",
    (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping; // 360度球体としてマッピング

        // scene.background = texture; // 👈もし背景も360度景色にしたい場合はこのコメントを外す
        scene.environment = texture;   // 🌟この光のデータを3Dモデルの反射や金属光沢に反映させる
    }
);

// -----------------------------------------------------
// 3Dモデル（BlenderのGLBファイル）の読み込み
// -----------------------------------------------------



// モデルを読み込むための準備
const loader = new GLTFLoader();

// loader.load("ファイルのパス", 成功した時の処理, 読み込み中の処理, 失敗した時の処理)
loader.load(
    "./img/star.glb",    // ここにBlenderからエクスポートした実際のファイル名を書きます
    (gltf) => {

        baseStarModel = gltf.scene;

        // 🌟【リアル化設定⑤】読み込んだモデルに、ライトの影を受け答えする設定を流し込む
        gltf.scene.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;    // 自分が影を作る
                child.receiveShadow = true; // 他の影が自分に映るようにする

            }
        });




    },
    undefined,    // 読み込み中の進捗（%など）は今回使わないので undefined
    (error) => {
        // もしファイルが見つからない、壊れているなどで失敗した場合にエラーログを出す
        console.error("モデルの読み込みに失敗しました", error);
    }
);

// three.js**********************************************************************************





// *****************************
// 各イベント
// ・カメラ選択用関数
// ・カメラの起動
// ・最初に戻るボタンを押した処理
// ・録画ボタン（#start-rec-btn）が押されたときの処理
// ・「動画を保存する」ボタンが押されたときの非同期処理（async）
// ******************************

// カメラ選択用関数----------------------------------
loadCameraList();
// ---------------------------------------------------

// カメラの起動------------------------------------

$("#to-camera-btn").on("click", function () {

    // 星の数とメモテキストの取得
    starNumber = Number($('input[name="rating"]:checked').val());
    memoText = $("#memo-input").val();

    // カメラを起動する関数
    startCamera();
});
// -------------------------------------------



// 最初に戻るボタンを押した処理---------------------------
// 確認・保存画面が消え、ポケモン呼び出し画面が出る
$("#retry-btn").on("click", function () {

    // パラパラ漫画ループ（drawLoop）を止める
    if (animationId) { cancelAnimationFrame(animationId); animationId = null; }

    // スマホのカメラ電源（ランプ）をオフにする
    if (video.srcObject) {
        video.srcObject.getTracks().forEach(function (track) {
            track.stop();
        });
        video.srcObject = null;
    }

    // プレビュー動画の停止 ＆ メモリ上の仮URLの破棄（お掃除）
    const resultVideo = $("#result-video")[0];
    resultVideo.pause();
    if (resultVideo.src) {
        URL.revokeObjectURL(resultVideo.src);
        resultVideo.src = "";
    }

    // カウントダウンタイマー（念のため）と画面の切り替え
    clearInterval(countdownTimer);

    $("#screen-result").hide();

    $("#screen-select").show();

    recordedBlob = null;

    $("#download-link").prop("disabled", false);

});
// -----------------------------------------




// 録画ボタン（#start-rec-btn）が押されたときの処理--------------------------------------------
$("#start-rec-btn").on("click", function () {

    // 連打防止ガード
    if (isRecording) return;

    mediaRecorder.start();

    let timeLeft = 5;

    // 画面を「撮影中（カウントダウン）」の表示にする
    isRecording = true;
    $("#start-rec-btn").prop("disabled", true).text("残り " + timeLeft + " 秒");
    // $("#guide-text").text("（残り " + timeLeft + " 秒）");

    // 1秒（1000ミリ秒）ごとに動くカウントダウン時計をスタート
    countdownTimer = setInterval(function () {
        timeLeft--; // 残り秒数を1減らす

        // まだ残り秒数がある場合
        if (timeLeft > 0) {
            $("#start-rec-btn").prop("disabled", true).text("残り " + timeLeft + " 秒");
            // $("#guide-text").text("（残り " + timeLeft + " 秒）");
        } else {
            //    $("#guide-text").text("撮影完了！動画を生成中...");
            mediaRecorder.stop();   // 録画を完全終了 → 自動で onstop が動いて結果画面へ
            clearInterval(countdownTimer);
            isRecording = false;
        }

    }, 1000);

});
// ----------------------------------------------------------------------------------------


// 「動画を保存する」ボタンが押されたときの非同期処理（async）-------------------------
$("#download-link").on("click", async function () {

// ガード処理：録画データ（recordedBlob）がまだ空なら、何もせず処理を中断する
    if (recordedBlob == null) return;

    // 通信中の連打（二重送信）を防ぐため、クリックされたボタン自身を無効化する
    $(this).prop('disabled', true);

    // 動画ファイルとテキストデータをまとめてPHPへ送るための「送信箱（FormData）」を作る
    const formData = new FormData();
    formData.append("video", recordedBlob, "memo-movie." + fileExt);    // 動画本体（第3引数でファイル名を指定）
    formData.append("starNumber", starNumber);  // 星の数（1〜5）
    formData.append("memoText", memoText);  // 一言メモの文字


    try {
        // fetch() で create.php へ非同期POST送信し、サーバーからの返答が来るまで待機（await）する
        const response = await fetch('create.php', { method: 'POST', body: formData });

        // サーバーから返ってきたレスポンスを JSON形式のデータとして読み取る
        const data = await response.json();

        // PHP側での保存が成功（status === 'success'）したら、一覧表示画面（read.php）へ移動する
        if (data.status === 'success') {
            window.location.href = 'read.php';
        } else {

             // PHP側で保存エラーが返ってきた場合は、もう一度押せるようにボタンを復活させる
            $(this).prop('disabled', false);
        }

    } catch (error) {

         // 通信エラー（ネットワーク切断やサーバー異常など）が起きた場合も、ボタンを復活させる
        $(this).prop('disabled', false)
    }

});



// ************************************************************************
// 自作関数各種
// ・選択されたカメラ（または背面カメラ）を起動し、リアルタイム合成と録画の準備を整える関数
// ・カメラ映像と★文字テキストをリアルタイムで合成し続ける関数：drawLoop()
// ・録画機（MediaRecorder）の初期設定と、録画完了後の動画生成処理を予約する関数
// ・選ばれた星の数（starNumber：1〜5）だけ3Dの星を複製し、画面下部に中央揃えで並べる関数
// ・端末に接続されているカメラ一覧を取得し、プルダウン（#camera-select）に並べる非同期関数
// ************************************************************************


// 選択されたカメラ（または背面カメラ）を起動し、リアルタイム合成と録画の準備を整える関数-----------------------
function startCamera() {

    // 1. 入力画面を隠して、撮影・合成画面を表示する
    $("#screen-select").hide();
    $("#screen-camera").show();

    // 2. 選ばれた星の数（1〜5）に合わせて3Dの星を生成・配置する
    createStars(starNumber);

    // 3. プルダウン（#camera-select）で選ばれているカメラ固有のID（deviceId）を取得する
    const selectedDeviceId = $("#camera-select").val();

    // getUserMedia に渡す「カメラの希望条件（制約オブジェクト）」を入れる箱を用意
    let videoConstraints;

    if(selectedDeviceId){
        videoConstraints = { 
            // カメラIDが選ばれている場合：exact（完全一致）を指定して、そのカメラをピンポイントで起動する
        // （※facingMode と同時に指定すると衝突することがあるため、ここでは deviceId のみを指定する）
            deviceId: { exact: selectedDeviceId }, 
            width: { ideal: 640 },  // 画角の指定
            height: { ideal: 360 } };   // 画角の指定
    }else{
        videoConstraints = { 
             // カメラIDが空（未選択など）の場合：従来通り、できれば外側カメラ（environment）を優先して起動する
            facingMode: { ideal: "environment" }, 
            width: { ideal: 640 },  // 画角の指定
            height: { ideal: 360 } };   // 画角の指定
    }

    // 4. ブラウザからスマホやPCのカメラにアクセスするための標準命令（Web API）
    navigator.mediaDevices.getUserMedia({
        video: videoConstraints,    // 上で組み立てたカメラ条件を渡す
        audio: false    // マイク（音声）は使わない指定
    })
        // navigator：今使っているブラウザ自体（ChromeやSafariなど）を表すオブジェクト。
        // .mediaDevices：ブラウザが認識しているカメラやマイクなどの機器一覧を管理する窓口。
        // .getUserMedia(...)：ユーザー（撮影者）に許可を求めて、カメラやマイクの映像・音声データ（ストリーム）を取得する命令。
        // この命令が動くと、スマホやPCの画面に「このサイトがカメラへのアクセスを求めています（許可 / ブロック）」というポップアップが出現
        // getUserMedia のカッコの中には、「どんなカメラ・マイクを使いたいか」という希望条件（制約オブジェクト）を渡す。
        // getUserMedia ブラウザにもともとある標準命令（Web API）
        // video: { facingMode: "environment" }
        // video：カメラ映像を使う、という指定。
        // facingMode: "environment"：スマホやタブレットの「背面カメラ（外側カメラ）」を使う、という指定
        // "environment" ＝ 環境（風景）側 ＝ 外側カメラ
        // "user" ＝ 自分（ユーザー）側 ＝ インカメラ（自撮りカメラ）
        // ※ 補足：{ facingMode: { ideal: "environment" } } のように ideal（できれば外側）を付けると、
        // スマホでは外側カメラを選びつつ、外側カメラがないPCでもエラーにならず内蔵Webカメラを自動で選んでくれるため便利。
        // audio: false マイク（音声）は使わない、という指定
        // もし true にすると「カメラとマイクの両方の許可」が必要になり、撮影者の声や周囲の雑音まで動画に入る
        .then(function (stream) {
            // streamは任意のもので、ブラウザが用意したデータを自分が名付けた箱（引数）で受け取っている
            // カメラから届いた生の映像ストリーム（stream）を、
            // 裏方の <video id="camera-video"> 要素のソース（再生元）として接続
            video.srcObject = stream;

            // <video> が映像の「メタデータ（付随情報：このカメラの縦幅・横幅は何ピクセルか、フレームレートはいくつか等）」を
            // 読み込み終わった瞬間に実行されるイベント予約
            // なぜこれが必要？：video.srcObject = stream; を書いた直後は、まだ映像の到着準備中で videoWidth が 0 のまま
            // サイズ情報が確定するこの合図を待つことで、失敗せずにCanvasのサイズを決められる
            video.onloadedmetadata = function () {

                // 合成用の画用紙（<canvas>）の内部解像度（横幅・縦幅のピクセル数）を、
                // カメラ映像（<video>）の元の縦横サイズとまったく同じ数値に書き換え
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;

                // 裏方の <video> の再生をスタート
                // これを実行しないと <video> が最初の1コマ目で一時停止したままになり、
                // あとで <canvas> に描き写しても静止画になる（HTML側に autoplay を書いていても、
                // JavaScript側でも明示的に .play() を呼んでおくとiPhone/Android両方で確実に動く）
                video.play();

                // 自作関数：カメラ映像・星・文字のリアルタイム合成ループを開始
                drawLoop();

                // 自作関数：録画機（MediaRecorder）の初期設定と完了時処理を予約
                setupRecorder();

                // 録画中フラグをリセットし、撮影ボタンを「5秒間撮影」として押せる状態にする
                isRecording = false;
                $("#start-rec-btn").text("5秒間撮影").prop("disabled", false);

                // console.log(canvas.width, canvas.height);
            };

            // スマホを横向き・縦向きに回転させてカメラの解像度が変わったときにCanvasも合わせる
            video.onresize = function () {
                if (!isRecording && video.videoWidth > 0 && video.videoHeight > 0) {
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                }
            };

        })
        .catch(function (err) {
             // カメラが他のアプリで使用中、または権限が拒否された場合などにエラーを表示
            console.error("カメラエラー詳細:", err.name, err.message);
            alert("カメラ関係のエラーです: " + err.name);
        })
};
// -----------------------------------------------------------------



// カメラ映像と★文字テキストをリアルタイムで合成し続ける関数（1秒間に約60回描画）----------------
function drawLoop() {

    // ctx.drawImage ブラウザにもともとある標準命令（Web API）
    // 背景
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    // （意味：video の今の映像を、左上 (0, 0) からCanvasの幅・高さいっぱいに描き写す）

    // 下敷き
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(0, canvas.height * 0.69, canvas.width, canvas.height * 0.31);


    // 中景
    for (const star of starList) {
        star.rotation.y += 0.03;
    }

    renderer.render(scene, camera);
    ctx.drawImage(renderer.domElement, 0, 0, canvas.width, canvas.height);

    // 前景その上に文字を描画

    ctx.font = "bold 24px sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";     // 横の中央
    ctx.textBaseline = "middle";  // 縦の中央
    ctx.fillText(memoText, canvas.width / 2, canvas.height * 0.90);


    // 次のフレーム（約1/60秒後）を予約
    // requestAnimationFrameブラウザにもともとある標準命令（Web API）
    animationId = requestAnimationFrame(drawLoop);
};
// ---------------------------------------------------------------



// 録画機（MediaRecorder）の初期設定と、録画完了後の動画生成処理を予約する関数-------------------------
function setupRecorder() {
    // 1. OS（iPhone / Android）ごとの対応動画形式を自動判別する
    // iPhone(Safari)は mp4 に対応、Android(Chrome)などは非対応なので webm に切り替える
    if (MediaRecorder.isTypeSupported("video/mp4")) {
        // Web API:MediaRecorder 分類：MediaStream Recording API
        // ブラウザ上で映像や音声のストリームを録画（レコーディング）するための機能
        // isTypeSupported() もこのAPIに付属している機能
        mimeType = "video/mp4";
        fileExt = "mp4";
    } else {
        mimeType = "video/webm";
        fileExt = "webm";
    }

    // 2. 合成済みの画用紙（canvas）から、1秒間30コマの動画ストリームを抜き出す
    // （カメラの <video> を直接録るとポケモンが映らないため、必ず canvas から録る）
    const canvasStream = canvas.captureStream(30);
    // Web API:canvas.captureStream(30) 分類：Media Capture from DOM Elements API
    // <canvas> に描かれている絵の動きをリアルタイムでキャプチャし、動画のストリームデータ（MediaStream）に変換する機能

    // 3. 録画データの破片（チャンク）を溜める配列を空にリセットし、録画機を生成する
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(canvasStream, { mimeType: mimeType });

    // 4. 録画中に動画データの破片が届くたび、配列（recordedChunks）に順番に溜め込む予約
    mediaRecorder.ondataavailable = function (e) {
        if (e.data.size > 0) {
            recordedChunks.push(e.data);
        }
    };

    // 5. 全カットが終わり、mediaRecorder.stop() が呼ばれた瞬間に実行される仕上げ処理の予約
    mediaRecorder.onstop = function () {

        // 溜まったデータの破片を1本の動画ファイル（recordedBlob）に合体させる
        recordedBlob = new Blob(recordedChunks, { type: mimeType });
        // Web API:new Blob(...) 分類：File API
        // バラバラに届いた動画データの破片（バイナリデータ）をひとまとめにして、
        // メモリ上に「1つのファイルのような塊（Binary Large Object）」を作る機能

        // メモリ上の動画データにアクセスするための「一時的なURL」を発行する
        const videoUrl = URL.createObjectURL(recordedBlob);
        // Web API:URL.createObjectURL(blob) 分類：File API / URL API
        // 役割：メモリ上に作った Blob データに対して、ブラウザ内だけで使える一時的なURL（blob:http://...）を発行

        // 結果画面の再生用 <video> と、保存用リンクに動画URLとファイル名をセットする
        $("#result-video").attr("src", videoUrl);


        // 撮影画面を隠して、結果プレビュー画面を表示する
        $("#screen-camera").hide();
        $("#screen-result").show();
    };
};
// --------------------------------------------------------------------------------------------


// 選ばれた星の数（starNumber：1〜5）だけ3Dの星を複製し、画面下部に中央揃えで並べる関数------
function createStars(starNumber) {

    // 1. 前回表示していた星がシーン内に残っていればすべて削除し、管理配列も空にリセットする
    for (const star of starList) {
        scene.remove(star);
    }
    starList = [];

    // ガード処理：元の3Dモデル（star.glb）がまだ読み込み終わっていなければ中断する
    if (!baseStarModel) return;

    // 2. 指定された数（starNumber）だけ星を複製して並べるループ
    for (let i = 0; i < starNumber; i++) {

        // 元の星モデルを丸ごと複製（クローン）する
        const star = baseStarModel.clone();

        // 画面に収まる大きさに縮小する（X, Y, Z すべて 0.2倍）
        star.scale.set(0.2, 0.2, 0.2);

         // 星と星の間隔（gap）を決め、全体が左右対称（中央揃え）になるようにX座標を計算する
        // 例：3個なら i=0,1,2 → -1.3, 0, +1.3 の位置に並ぶ
        const gap = 1.3;
        star.position.x = (i - (starNumber - 1) / 2) * gap;

         // 画面の下部（黒い下敷き帯の上あたり）に配置するため、Y座標をマイナス方向に下げる
        star.position.y = -1.3;

         // 3D空間（劇場）に星を追加し、あとで回転や削除ができるように管理配列へ保管する
        scene.add(star);
        starList.push(star);
    }
};
// ---------------------------------------------------------------------------------



// 端末に接続されているカメラ一覧を取得し、プルダウン（#camera-select）に並べる非同期関数------
async function loadCameraList() {

    try {

        // 1. ブラウザのセキュリティ仕様上、一度カメラ許可を得ないとカメラ名（label）が空になるため、
        // まず仮でカメラを起動してユーザーからアクセス許可をもらう
        const tempStream = await navigator.mediaDevices.getUserMedia({ video: true });

        // 許可をもらったら、仮で起動したカメラの電源（ランプ）はすぐにオフにして解放する
        tempStream.getTracks().forEach(track => track.stop());

        // 2. enumerateDevices()（Media Capture and Streams API）を使い、
        // 端末に接続されているすべてのメディア機器（カメラ・マイク・スピーカー等）の一覧を取得する
        const cameraList = await navigator.mediaDevices.enumerateDevices();

        // プルダウンの中身を一度空にリセットする
        $("#camera-select").empty();

        // 3. 取得した機器一覧から「映像入力（videoinput＝カメラ）」だけを抜き出して選択肢に追加する
        let count = 1;
        for (const list of cameraList) {
            if (list.kind === "videoinput") {

                 // value に固有のカメラID（deviceId）、表示文字にカメラ名（取れない場合は「カメラ 1」等）をセット
                $("#camera-select").append(`<option value="${list.deviceId}">${list.label || "カメラ " + count}</option>`);
                count++;
            }
        }

    } catch (error) {
        // カメラの許可が拒否された場合や、カメラが1台も繋がっていない場合はエラーを出力する
        console.error("カメラ一覧の取得に失敗:", error);
    }

};
// ---------------------------------------------------------------------------------------------