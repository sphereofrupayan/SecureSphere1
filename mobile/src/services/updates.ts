import Constants from "expo-constants";
import { File, Paths } from "expo-file-system";
import * as Linking from "expo-linking";
import * as Sharing from "expo-sharing";
import * as Updates from "expo-updates";
import { Platform } from "react-native";
import { ENV } from "@/constants/env";

export interface UpdateStatusInfo {
  isEnabled: boolean;
  isEmbeddedLaunch: boolean;
  channel: string;
  runtimeVersion: string;
  versionCode: number;
  updateId: string | null;
}

export interface RemoteReleaseManifest {
  version: string;
  versionCode: number;
  apkUrl: string;
  downloadPageUrl: string;
  releaseNotes?: string;
}

export interface UpdateProgressEvent {
  stage:
    | "checking"
    | "downloading-ota"
    | "installing-ota"
    | "downloading-apk"
    | "installing-apk"
    | "done";
  progress: number;
  label: string;
}

const DEFAULT_RELEASE_MANIFEST: RemoteReleaseManifest = {
  version: "1.0.2",
  versionCode: 4,
  apkUrl:
    "https://expo.dev/artifacts/eas/3zD7SddaRqqlJ6URfa6mIa7Ob51FHOC29TcPFPrjcFk.apk",
  downloadPageUrl: "https://securesphere-app.netlify.app/download",
  releaseNotes:
    "Native Android WebRTC voice with global Metered TURN relay, WhatsApp-style call bar & automatic in-app update installer.",
};

const MANIFEST_URLS: string[] = [
  "https://securesphere-app.netlify.app/app-version.json",
  ...(ENV.apiUrl ? [`${ENV.apiUrl}/api/app-version`] : []),
];

export function getUpdateStatusInfo(): UpdateStatusInfo {
  const isEnabled = Boolean(Updates.isEnabled);
  const rawCode = Constants.expoConfig?.android?.versionCode;
  return {
    isEnabled,
    isEmbeddedLaunch: isEnabled ? Updates.isEmbeddedLaunch : true,
    channel: isEnabled && Updates.channel ? Updates.channel : "production",
    runtimeVersion:
      (isEnabled && Updates.runtimeVersion) ||
      Constants.expoConfig?.version ||
      "1.0.2",
    versionCode: typeof rawCode === "number" && rawCode > 0 ? rawCode : 4,
    updateId: isEnabled ? Updates.updateId ?? null : null,
  };
}

function compareSemver(a: string, b: string): number {
  const pa = a.split(".").map(n => parseInt(n, 10) || 0);
  const pb = b.split(".").map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    const da = pa[i] ?? 0;
    const db = pb[i] ?? 0;
    if (da > db) return 1;
    if (da < db) return -1;
  }
  return 0;
}

export function isNewerRelease(
  manifest: RemoteReleaseManifest,
  currentVersion: string,
  currentVersionCode: number
): boolean {
  if (manifest.versionCode > currentVersionCode) return true;
  if (compareSemver(manifest.version, currentVersion) > 0) return true;
  return false;
}

export async function fetchRemoteReleaseManifest(): Promise<RemoteReleaseManifest> {
  for (const url of MANIFEST_URLS) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(`${url}?t=${Date.now()}`, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as Partial<RemoteReleaseManifest>;
        if (data && typeof data.version === "string" && typeof data.apkUrl === "string") {
          return {
            version: data.version,
            versionCode:
              typeof data.versionCode === "number"
                ? data.versionCode
                : DEFAULT_RELEASE_MANIFEST.versionCode,
            apkUrl: data.apkUrl,
            downloadPageUrl:
              data.downloadPageUrl || DEFAULT_RELEASE_MANIFEST.downloadPageUrl,
            releaseNotes: data.releaseNotes || DEFAULT_RELEASE_MANIFEST.releaseNotes,
          };
        }
      }
    } catch {
      // Fall through to next manifest source
    }
  }
  return DEFAULT_RELEASE_MANIFEST;
}

export async function downloadAndInstallApkUpdate(
  manifest: RemoteReleaseManifest,
  onProgress?: (event: UpdateProgressEvent) => void
): Promise<{ status: "updated" | "error"; message: string }> {
  const apkUrl = manifest.apkUrl || DEFAULT_RELEASE_MANIFEST.apkUrl;

  if (Platform.OS === "web") {
    onProgress?.({
      stage: "installing-apk",
      progress: 1,
      label: `Downloading SecureSphere v${manifest.version} APK...`,
    });
    await Linking.openURL(apkUrl);
    return {
      status: "updated",
      message: `SecureSphere v${manifest.version} installer download started automatically.`,
    };
  }

  try {
    const fileName = `SecureSphere-v${manifest.version.replace(/[^0-9A-Za-z._-]/g, "_")}.apk`;
    const targetFile = new File(Paths.cache, fileName);
    try {
      if (targetFile.exists) {
        targetFile.delete();
      }
    } catch {
      // Ignore pre-delete error
    }

    onProgress?.({
      stage: "downloading-apk",
      progress: 0.04,
      label: `Downloading SecureSphere v${manifest.version} (4%)...`,
    });

    const task = File.createDownloadTask(apkUrl, targetFile, {
      onProgress: ({ bytesWritten, totalBytes }) => {
        const ratio =
          totalBytes > 0
            ? Math.max(0.05, Math.min(0.98, bytesWritten / totalBytes))
            : 0.5;
        const pct = Math.round(ratio * 100);
        onProgress?.({
          stage: "downloading-apk",
          progress: ratio,
          label: `Downloading SecureSphere v${manifest.version} (${pct}%)...`,
        });
      },
    });

    const downloadedFile = (await task.downloadAsync()) ?? targetFile;

    onProgress?.({
      stage: "installing-apk",
      progress: 1,
      label: `Launching Android installer for v${manifest.version}...`,
    });

    const apkMime = "application/vnd.android.package-archive";
    let launched = false;

    if (Platform.OS === "android") {
      try {
        await downloadedFile.preview({
          title: `Install SecureSphere v${manifest.version}`,
          mimeType: apkMime,
        });
        launched = true;
      } catch {
        launched = false;
      }
    }

    if (!launched && (await Sharing.isAvailableAsync())) {
      try {
        await Sharing.shareAsync(downloadedFile.uri, {
          mimeType: apkMime,
          dialogTitle: `Install SecureSphere v${manifest.version}`,
        });
        launched = true;
      } catch {
        launched = false;
      }
    }

    if (!launched) {
      await Linking.openURL(apkUrl);
    }

    onProgress?.({
      stage: "done",
      progress: 1,
      label: `Update v${manifest.version} ready to install.`,
    });

    return {
      status: "updated",
      message: `SecureSphere v${manifest.version} downloaded and package installer launched automatically.`,
    };
  } catch (error) {
    // Fallback: open direct signed APK URL so Android system downloader & installer handles it
    try {
      await Linking.openURL(apkUrl);
      return {
        status: "updated",
        message: `Downloading SecureSphere v${manifest.version} via system installer...`,
      };
    } catch {
      return {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to download and install update right now.",
      };
    }
  }
}

export async function checkForOtaUpdateSafely(options?: {
  autoInstallApkOnTap?: boolean;
  onProgress?: (event: UpdateProgressEvent) => void;
}): Promise<{
  status: "unsupported" | "up-to-date" | "updated" | "error";
  message: string;
}> {
  const onProgress = options?.onProgress;
  const autoInstallApkOnTap = options?.autoInstallApkOnTap ?? true;
  const info = getUpdateStatusInfo();

  onProgress?.({
    stage: "checking",
    progress: 0.12,
    label: "Checking for over-the-air & native APK updates...",
  });

  // 1. Check & auto-install Expo EAS OTA bundle if enabled
  if (!__DEV__ && Updates.isEnabled) {
    try {
      const check = await Updates.checkForUpdateAsync();
      if (check.isAvailable) {
        onProgress?.({
          stage: "downloading-ota",
          progress: 0.55,
          label: "Downloading over-the-air update...",
        });
        await Updates.fetchUpdateAsync();
        onProgress?.({
          stage: "installing-ota",
          progress: 1,
          label: "Applying update & restarting SecureSphere...",
        });
        await Updates.reloadAsync();
        return {
          status: "updated",
          message: "Update downloaded and installed. Reloading SecureSphere...",
        };
      }
    } catch {
      // Continue to native APK manifest check & auto-installer
    }
  }

  // 2. Check remote release manifest & automatically download + launch native APK installer
  const manifest = await fetchRemoteReleaseManifest();
  const newerAvailable = isNewerRelease(manifest, info.runtimeVersion, info.versionCode);

  if (newerAvailable || autoInstallApkOnTap) {
    return downloadAndInstallApkUpdate(manifest, onProgress);
  }

  return {
    status: "up-to-date",
    message: `You are running the latest SecureSphere v${info.runtimeVersion}.`,
  };
}

let startupCheckDone = false;

export async function runSilentStartupAutoUpdate(): Promise<void> {
  if (startupCheckDone) return;
  startupCheckDone = true;

  try {
    if (!__DEV__ && Updates.isEnabled) {
      const check = await Updates.checkForUpdateAsync();
      if (check.isAvailable) {
        await Updates.fetchUpdateAsync();
        await Updates.reloadAsync();
        return;
      }
    }

    const info = getUpdateStatusInfo();
    const manifest = await fetchRemoteReleaseManifest();
    if (isNewerRelease(manifest, info.runtimeVersion, info.versionCode)) {
      await downloadAndInstallApkUpdate(manifest);
    }
  } catch {
    // Silent background check ignore
  }
}
