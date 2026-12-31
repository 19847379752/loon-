// Douyu followed-feed ad filter for Loon (Response Script).
// Verified 2026-12-31 against a live capture of
// POST https://apiv3.douyucdn.cn/mgapi/yubanc/api/feed/followedUserFeedList/v2
// The response is { error, msg, data: { list: [...] } } where normal posts
// are { type: "feed", feed: {...} } and the ad card is { type: "ad", ad: {...} }.
// Only those ad items are removed. Fail-open: any unexpected shape or parse
// error returns the original body unchanged.

function main() {
  try {
    if (typeof $response === "undefined" || !$response ||
        typeof $response.body !== "string" || !$response.body) {
      $done({});
      return;
    }
    var data = JSON.parse($response.body);
    if (!data || typeof data !== "object" ||
        !data.data || typeof data.data !== "object" ||
        !Array.isArray(data.data.list)) {
      $done({});
      return;
    }
    var before = data.data.list.length;
    data.data.list = data.data.list.filter(function (item) {
      var isAd = item && typeof item === "object" &&
        item.type === "ad" &&
        item.ad && typeof item.ad === "object";
      return !isAd;
    });
    var removed = before - data.data.list.length;
    if (removed > 0) {
      console.log("douyu_feed_adblock: removed " + removed + " ad item(s)");
      $done({ body: JSON.stringify(data) });
    } else {
      // No ad item: pass the original bytes through untouched.
      $done({});
    }
  } catch (e) {
    // Fail open: never break the feed on an unexpected payload.
    $done({});
  }
}

main();
