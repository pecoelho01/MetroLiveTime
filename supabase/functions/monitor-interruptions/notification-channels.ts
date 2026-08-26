export interface NotificationChannelResults {
  mobile: number;
  webPush: number;
  errors: unknown[];
}

export async function dispatchNotificationChannels(
  dispatchMobile: () => Promise<number>,
  dispatchWebPush: () => Promise<number>,
): Promise<NotificationChannelResults> {
  const [mobileResult, webPushResult] = await Promise.allSettled([
    dispatchMobile(),
    dispatchWebPush(),
  ]);

  return {
    mobile: mobileResult.status === "fulfilled" ? mobileResult.value : 0,
    webPush: webPushResult.status === "fulfilled" ? webPushResult.value : 0,
    errors: [
      mobileResult.status === "rejected" ? mobileResult.reason : null,
      webPushResult.status === "rejected" ? webPushResult.reason : null,
    ].filter((error) => error !== null),
  };
}
