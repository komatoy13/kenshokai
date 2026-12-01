# 動作確認スクリプト
Node.js と jsdom が必要です（`npm install jsdom`）。日本時間で実行します。

    cd tests && npm install jsdom
    TZ=Asia/Tokyo node test_stage1.js   # 同姓表示・メールのABC/前回/誓願・設定・見出し固定CSS
    TZ=Asia/Tokyo node test_stage2.js   # 申込書（集計表・メール・保存・分析・リセット）
    TZ=Asia/Tokyo node smoke.js         # 全タブが開けるか・文面取り込みの1例

「Could not load script … xlsx」の表示は、jsdom が外部のExcelライブラリを読めないだけで無視して構いません。
