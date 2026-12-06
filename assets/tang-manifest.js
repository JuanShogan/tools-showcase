/* ═══════════════════════════════════════════════════════════
   SHOGAN LAB // 「来点唐曲」精选 31 首曲库清单（经典非模块化，离线可用）
   来源合集：唐笑🍬（https://b23.tv/eeGz032）
   收录分区：全糖（27 首） + 周唐伦（4 首）= 31 首精华
   提示：将下载好的音频放入 assets/tang/raw/ 后运行：
         node scripts/import-tang-audio.mjs
         脚本会自动匹配、压制为轻量 64kbps .m4a 并更新本清单 ready 状态。
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

  global.SHOGAN_TANG_MANIFEST = {
    version: 1,
    collectionTitle: '唐笑🍬',
    collectionUrl: 'https://space.bilibili.com/3493123760065282/channel/collectiondetail?sid=6296320',
    shortUrl: 'https://b23.tv/eeGz032',
    updatedAt: '2026-12-06',
    sections: [
      { id: 'all',  label: { 'zh-CN': '全部',   'zh-TW': '全部',   'en': 'All',       'ja': 'すべて' } },
      { id: 'full', label: { 'zh-CN': '全糖',   'zh-TW': '全糖',   'en': 'Full Sugar','ja': '全糖' } },
      { id: 'jay',  label: { 'zh-CN': '周唐伦', 'zh-TW': '周唐倫', 'en': 'Jay Tang',  'ja': '周唐倫' } }
    ],
    tracks: [
      { id: 'T01', bvid: 'BV1bjiuBFE6g', section: 'full', title: '看完这集还是不过年好', rawTitle: '🍬看完这集还是不过年好🍬', duration: 62, durationText: '01:02', file: 'assets/tang/tracks/T01-BV1bjiuBFE6g.m4a', ready: false },
      { id: 'T02', bvid: 'BV1e5Y36MEFm', section: 'full', title: '神人的彼端【The Other Side of Paradise】', rawTitle: '🐧神人的彼端【The Other Side of Paradise】🐧', duration: 132, durationText: '02:12', file: 'assets/tang/tracks/T02-BV1e5Y36MEFm.m4a', ready: false },
      { id: 'T03', bvid: 'BV19sJH6PELm', section: 'full', title: '在羽丘后门注射胰岛素的俩神人', rawTitle: '🐧在羽丘后门注射胰岛素的俩神人🍬', duration: 92, durationText: '01:32', file: 'assets/tang/tracks/T03-BV19sJH6PELm.m4a', ready: false },
      { id: 'T04', bvid: 'BV1e6hw6kEPC', section: 'full', title: '在后门注射胰岛素的俩神人（完整版）', rawTitle: '🐧在后门注射胰岛素的俩神人🍬（完整版）', duration: 209, durationText: '03:29', file: 'assets/tang/tracks/T04-BV1e6hw6kEPC.m4a', ready: false },
      { id: 'T05', bvid: 'BV1yVXKBpEPo', section: 'full', title: '有一只唐氏在你的草坪上', rawTitle: '🍬有一只唐氏在你的草坪上🍬', duration: 163, durationText: '02:43', file: 'assets/tang/tracks/T05-BV1yVXKBpEPo.m4a', ready: false },
      { id: 'T06', bvid: 'BV1KuH762ETJ', section: 'full', title: '捣唐猪（整完版）', rawTitle: '🍬捣 唐 猪🍬(整完版)', duration: 123, durationText: '02:03', file: 'assets/tang/tracks/T06-BV1KuH762ETJ.m4a', ready: false },
      { id: 'T07', bvid: 'BV1ZBZeBqELz', section: 'full', title: '捣唐猪', rawTitle: '🍬捣 唐 猪🍬', duration: 71, durationText: '01:11', file: 'assets/tang/tracks/T07-BV1ZBZeBqELz.m4a', ready: false },
      { id: 'T08', bvid: 'BV1Xb6vBDEVv', section: 'full', title: '愤怒的唐鸟', rawTitle: '🍬愤 怒 的 唐 鸟🍬', duration: 69, durationText: '01:09', file: 'assets/tang/tracks/T08-BV1Xb6vBDEVv.m4a', ready: false },
      { id: 'T09', bvid: 'BV12qofBHESS', section: 'full', title: '“unhappy”', rawTitle: '🐧“unhappy”🐧', duration: 99, durationText: '01:39', file: 'assets/tang/tracks/T09-BV12qofBHESS.m4a', ready: false },
      { id: 'T10', bvid: 'BV1UPPYzYEjq', section: 'full', title: '粉糖色的回忆', rawTitle: '🍬粉糖色的回忆🍬', duration: 90, durationText: '01:30', file: 'assets/tang/tracks/T10-BV1UPPYzYEjq.m4a', ready: false },
      { id: 'T11', bvid: 'BV1UhKv68EWP', section: 'full', title: '我的悲伤是唐做的（完整版）', rawTitle: '🍬我的悲伤是唐做的🍬（完整版）', duration: 220, durationText: '03:40', file: 'assets/tang/tracks/T11-BV1UhKv68EWP.m4a', ready: false },
      { id: 'T12', bvid: 'BV14JKS6NEKp', section: 'full', title: '【完整版】I Love You So', rawTitle: '【完整版】🍬I Love You So🍬', duration: 116, durationText: '01:56', file: 'assets/tang/tracks/T12-BV14JKS6NEKp.m4a', ready: false },
      { id: 'T13', bvid: 'BV1T33d6YEBd', section: 'full', title: '致敬童年少女乐队神曲《再咕嘎》！听哭168亿迷途之子', rawTitle: '🍬致敬童年少女乐队神曲《再咕嘎》🐧！听哭168亿迷途之子😭【B萌应援】', duration: 80, durationText: '01:20', file: 'assets/tang/tracks/T13-BV1T33d6YEBd.m4a', ready: false },
      { id: 'T14', bvid: 'BV1eiixBnE3o', section: 'full', title: '起笑了｜“以唐之名，你还愿意吗”', rawTitle: '🍬起笑了🍬｜“以唐之名，你还愿意吗”', duration: 102, durationText: '01:42', file: 'assets/tang/tracks/T14-BV1eiixBnE3o.m4a', ready: false },
      { id: 'T15', bvid: 'BV1dhWX6NE5d', section: 'full', title: '我自己做的时候都没绷住（红日）', rawTitle: '🍬我自己做的时候都没绷住🍬（红日）', duration: 62, durationText: '01:02', file: 'assets/tang/tracks/T15-BV1dhWX6NE5d.m4a', ready: false },
      { id: 'T16', bvid: 'BV1S6sm6mEYj', section: 'full', title: '我自己做的时候都没绷住（红日 · 整完版）', rawTitle: '🍬我自己做的时候都没绷住🍬（红日）（整完版）', duration: 139, durationText: '02:19', file: 'assets/tang/tracks/T16-BV1S6sm6mEYj.m4a', ready: false },
      { id: 'T17', bvid: 'BV1ieWe6nE9u', section: 'full', title: '朝你大股唐一把', rawTitle: '🍬朝你大股唐一把🍬', duration: 80, durationText: '01:20', file: 'assets/tang/tracks/T17-BV1ieWe6nE9u.m4a', ready: false },
      { id: 'T18', bvid: 'BV1qVs86GEkZ', section: 'full', title: '好糖的一只小跳蛙', rawTitle: '🍬好糖的一只小跳蛙🍬', duration: 83, durationText: '01:23', file: 'assets/tang/tracks/T18-BV1qVs86GEkZ.m4a', ready: false },
      { id: 'T19', bvid: 'BV18Z1yz3ESS', section: 'full', title: '不唐不用花钱', rawTitle: '🍬不唐不用花钱🍬', duration: 77, durationText: '01:17', file: 'assets/tang/tracks/T19-BV18Z1yz3ESS.m4a', ready: false },
      { id: 'T20', bvid: 'BV1VVsq6xESt', section: 'full', title: '那要我绷住了呢（上海滩）', rawTitle: '🍬那要我绷住了呢🍬（上海滩）', duration: 106, durationText: '01:46', file: 'assets/tang/tracks/T20-BV1VVsq6xESt.m4a', ready: false },
      { id: 'T21', bvid: 'BV1ap1DzbEvb', section: 'full', title: '噔噔噔噔噔噔噔噔噔（难绷版）', rawTitle: '🍬噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔🍬', duration: 63, durationText: '01:03', file: 'assets/tang/tracks/T21-BV1ap1DzbEvb.m4a', ready: false },
      { id: 'T22', bvid: 'BV1bLkvzMEoA', section: 'full', title: '噔噔噔噔噔噔噔噔（完整版）', rawTitle: '🍬噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔噔🍬（完整版）', duration: 87, durationText: '01:27', file: 'assets/tang/tracks/T22-BV1bLkvzMEoA.m4a', ready: false },
      { id: 'T23', bvid: 'BV1uukkzxERj', section: 'full', title: '根本没有这种芒种', rawTitle: '🍬根本没有这种芒种🍬', duration: 64, durationText: '01:04', file: 'assets/tang/tracks/T23-BV1uukkzxERj.m4a', ready: false },
      { id: 'T24', bvid: 'BV1gokxzEEDF', section: 'full', title: '我真该睡了', rawTitle: '🍬我真该睡了🍬', duration: 81, durationText: '01:21', file: 'assets/tang/tracks/T24-BV1gokxzEEDF.m4a', ready: false },
      { id: 'T25', bvid: 'BV19CkYzgEXS', section: 'full', title: '蓝莲糖', rawTitle: '🍬蓝 莲 糖🍬', duration: 89, durationText: '01:29', file: 'assets/tang/tracks/T25-BV19CkYzgEXS.m4a', ready: false },
      { id: 'T26', bvid: 'BV1y4CuzZEy1', section: 'full', title: '根本就没有这样的游乐王子', rawTitle: '🍬根本就没有这样的游乐王子🍬', duration: 78, durationText: '01:18', file: 'assets/tang/tracks/T26-BV1y4CuzZEy1.m4a', ready: false },
      { id: 'T27', bvid: 'BV1Z7kpz7ExA', section: 'full', title: '根本就没有这样的许嵩', rawTitle: '🍬根本就没有这样的许嵩🍬', duration: 101, durationText: '01:41', file: 'assets/tang/tracks/T27-BV1Z7kpz7ExA.m4a', ready: false },
      { id: 'T28', bvid: 'BV1oYWo6JE98', section: 'jay',  title: '周杰伦听完都气笑了（花海）', rawTitle: '🍬周杰伦听完都气笑了🍬（花海）', duration: 132, durationText: '02:12', file: 'assets/tang/tracks/T28-BV1oYWo6JE98.m4a', ready: false },
      { id: 'T29', bvid: 'BV1dLyYzjEkA', section: 'jay',  title: '周杰伦听完都气笑了 2.0（晴天）', rawTitle: '🍬周杰伦听完都气笑了2.0🍬（晴天）', duration: 132, durationText: '02:12', file: 'assets/tang/tracks/T29-BV1dLyYzjEkA.m4a', ready: false },
      { id: 'T30', bvid: 'BV1sczSBVEfT', section: 'jay',  title: '蒲公英的约定｜“一起长大的约定，那样唐氏”', rawTitle: '🍬蒲公英的约定🍬｜“一起长大的约定，那样唐氏”', duration: 62, durationText: '01:02', file: 'assets/tang/tracks/T30-BV1sczSBVEfT.m4a', ready: false },
      { id: 'T31', bvid: 'BV1r9pGz5Ena', section: 'jay',  title: '再给我两颗菇 让我把咕咕结成嘎', rawTitle: '🐧再给我两颗菇 让我把咕咕结成嘎🐧', duration: 43, durationText: '00:43', file: 'assets/tang/tracks/T31-BV1r9pGz5Ena.m4a', ready: false }
    ]
  };
})(window);
