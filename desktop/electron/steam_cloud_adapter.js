(function () {
  if (!window.TSG || !window.TSG.StorageAdapter) return;
  if (!window.TSG_DESKTOP_STORE) return;

  var LEGACY_KEYS = [
    'tsg_fc_save_auto',
    'tsg_fc_save_1',
    'tsg_fc_save_2',
    'tsg_fc_save_3',
    'tsg_fc_settings_v1',
    'tsg_fc_cleared_v1',
    'tsg_audio_prefs',
  ];

  var cloud = window.TSG_DESKTOP_STORE;
  try {
    for (var i = 0; i < LEGACY_KEYS.length; i++) {
      var k = LEGACY_KEYS[i];
      if (cloud.getItem(k) === null && window.localStorage) {
        var oldVal = window.localStorage.getItem(k);
        if (oldVal !== null) cloud.setItem(k, oldVal);
      }
    }
  } catch (_) {}

  window.TSG.StorageAdapter.setBackend(cloud, 'steam_cloud_fs');
})();
