setShareLinks();

function socialWindow(url) {
    var left = (screen.width - 570) / 2;
    var top = (screen.height - 570) / 2;
    var params = "menubar=no,toolbar=no,status=no,width=570,height=570,top=" + top + ",left=" + left;
    window.open(url, "NewWindow", params);
}
function setShareLinks() {
    var pageUrl = encodeURIComponent(document.URL);
    var tweet = encodeURIComponent(jQuery("meta[name='description']").attr("content"));
    jQuery(".social_share.facebook").on("click", function() {
        url = "https://www.facebook.com/sharer.php?u=" + pageUrl;
        socialWindow(url);
    });
    jQuery(".social_share.whatsapp").on("click", function() {
        url = "https://api.whatsapp.com/send?text=" + pageUrl;
        socialWindow(url);
    });
    jQuery(".social_share.twitter").on("click", function() {
        url = "https://twitter.com/intent/tweet?url=" + pageUrl + "&text=" + tweet;
        socialWindow(url);
    });
    jQuery(".social_share.linkedin").on("click", function() {
        url = "https://www.linkedin.com/sharing/share-offsite/?url=" + pageUrl;
        socialWindow(url);
    })
}
