/**
 * /////////////////////////////////////////////////////////////////////////////
 *
 * @Copyright (C) 2025 Kruczek Labs LLC
 *
 * KeepTrack is free software: you can redistribute it and/or modify it under the
 * terms of the GNU Affero General Public License as published by the Free Software
 * Foundation, either version 3 of the License, or (at your option) any later version.
 *
 * KeepTrack is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY;
 * without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 * See the GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License along with
 * KeepTrack. If not, see <http://www.gnu.org/licenses/>.
 *
 * /////////////////////////////////////////////////////////////////////////////
 *
 * Settings for the Modulyth Satellite Tracker (configs/modulyth).
 * Based on the OSS profile, set up for a self-hosted deployment that is
 * embedded on modulyth.com.
 */

const settingsOverride = {
  // Same base as configs/oss
  isEnableJscCatalog: false,
  isAutoStart: true,

  // Self-hosted: there is no KeepTrack account to log in with, so let every
  // plugin run without the login gate (the setting exists for this case).
  isDisableLoginGate: true,

  // No KeepTrack ads or Google Analytics on this deployment.
  isShowAds: false,
  isDisableTelemetry: true,
};

/*
 * KeepTrack opens a pre-filled GitHub issue on the upstream repository in a new
 * tab whenever an uncaught error occurs (outside localhost). On this deployment
 * those reports would land upstream for problems that may come from our own
 * configuration, and the tabs pop up inside modulyth.com. Errors still show a
 * toast and are logged to the console.
 */
(function () {
  const nativeOpen = window.open.bind(window);
  const upstreamIssuePrefix = 'https://github.com/thkruz/keeptrack.space/issues/new';

  window.open = function (url, ...rest) {
    if (typeof url === 'string' && url.startsWith(upstreamIssuePrefix)) {
      return null;
    }

    return nativeOpen(url, ...rest);
  };
})();

// Expose these to the console
window.settingsOverride = settingsOverride;
