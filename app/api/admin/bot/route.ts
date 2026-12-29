import { HttpError } from "@/lib/auth";
import { appUrl, getHook, hookUrl, setHook, telegram } from "@/lib/bot";
import { adminRoute } from "@/lib/route";

export const GET = adminRoute(async () => {
  const [me, info] = await Promise.all([
    telegram<{ username: string }>("getMe"), getHook(),
  ]);
  return { username: me.username, connected: info.url === hookUrl(), other: !!info.url && info.url !== hookUrl() };
});

export const POST = adminRoute(async () => {
  if (!appUrl()) throw new HttpError(400, "Ilova manzili sozlanmagan.");
  const info = await getHook();
  if (info.url && info.url !== hookUrl()) throw new HttpError(409, "Bu bot boshqa dasturga ulangan. Avval uni uzing.");
  await setHook();
  await telegram("setChatMenuButton", { menu_button: { type: "web_app", text: "Darslar", web_app: { url: appUrl() } } });
});
