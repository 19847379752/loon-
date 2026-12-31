// Xiaohongshu search pagination fix for Loon (Response Script).
//
// Companion to kelee's 「小红书去广告」 (RedPaper_remove_ads.lpx). That plugin's
// search handler whitelists only model_type === "note":
//   obj.data.items = obj.data.items.filter((i) => i?.model_type === "note");
// On a first search the page contains many non-note cards (ads / goods /
// other card types), so only ~7 items survive and the app concludes there
// is no more content, even though pagination fields say otherwise.
//
// This script must run BEFORE the original plugin's search script (Loon runs
// only the first matching Response Script). It removes only clearly-marked
// ad cards and keeps every other card type, plus all pagination fields
// (has_more / search_id / cursor etc.) untouched.
// Fail-open: any unexpected shape or parse error returns the original body.

function main() {
  try {
    // Plugin argument: { enabled: boolean } — off means pure passthrough,
    // which still shadows the original plugin's search filter.
    var enabled = true;
    if (typeof $argument !== "undefined" && $argument &&
        typeof $argument === "object" && $argument.enabled === false) {
      enabled = false;
    }
    if (!enabled) {
      $done({});
      return;
    }

    if (typeof $response === "undefined" || !$response ||
        typeof $response.body !== "string" || !$response.body) {
      $done({});
      return;
    }

    var obj = JSON.parse($response.body);
    if (!obj || typeof obj !== "object" ||
        !obj.data || typeof obj.data !== "object" ||
        !Array.isArray(obj.data.items)) {
      $done({});
      return;
    }

    var before = obj.data.items.length;
    obj.data.items = obj.data.items.filter(function (item) {
      if (!item || typeof item !== "object") return true;
      var isAd =
        item.model_type === "ads" ||
        item.model_type === "ad" ||
        (item.ads && typeof item.ads === "object") ||
        Object.prototype.hasOwnProperty.call(item, "ads_info");
      return !isAd;
    });

    var removed = before - obj.data.items.length;
    if (removed > 0) {
      console.log("xiaohongshu_search_fix: removed " + removed + " ad item(s), kept " + obj.data.items.length);
      $done({ body: JSON.stringify(obj) });
    } else {
      $done({});
    }
  } catch (e) {
    $done({});
  }
}

main();
