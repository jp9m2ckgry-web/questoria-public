# QUESTORIA — GitHub Pages公開用

Vercelで公開中の暗号化配信ファイルだけをコピーして、GitHub Pagesで通常プレイするためのリポジトリです。開発元は非公開のQUESTORIAリポジトリのまま、Vercel版も維持します。

GitHub Actionsの「Publish QUESTORIA to GitHub Pages」を実行すると、Vercelの現在の公開版を再コピーします。合言葉・開発者の認証情報・原本問題・素材・プレイヤーセーブをこのリポジトリへ保存する必要はありません。暗号化ファイルはPages用のビルド成果物として公開します。

- 通常プレイ：GitHub PagesのURL。公開完了後のActions出力が実際のURLです。
- 開発者管理：DEV内のボタンから既存Vercel版を別タブで開き、本人認証します。
- 問題の停止・編集反映：Vercelの読込専用APIを利用するため、プレイ時にもVercelへの通信が必要です。
- セーブ：Vercel版とGitHub版はブラウザの保存元が異なり、別管理です。既存のVercelセーブは変更しません。自動転送は行いません。
- 再公開：Vercelの公開更新後、このリポジトリのActionsで同じワークフローを再実行してください。

所有者がSettings → Pages → SourceをGitHub Actionsに設定してから公開します。標準のGITHUB_TOKENではPagesの初期有効化ができないため、追加の個人トークンを登録せず、この設定だけをGitHub画面で行います。先に実行して失敗した場合は、設定後にワークフローを再実行します。
