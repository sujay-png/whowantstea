import "server-only";
import { cookies } from "next/headers";
import { cookieOptions } from "@/lib/cookie-options";

const DEVICE_COOKIE = "chai-device";

/* The device: which name this phone or laptop picked. */

type Device = { id: string; secret: string };

export async function readDevice(): Promise<Device | null> {
  const value = (await cookies()).get(DEVICE_COOKIE)?.value;
  const split = value?.indexOf(":") ?? -1;
  return value && split > 0 ? { secret: value.slice(0, split), id: value.slice(split + 1) } : null;
}

export async function writeDevice(device: Device | null) {
  const jar = await cookies();
  if (device) jar.set(DEVICE_COOKIE, `${device.secret}:${device.id}`, cookieOptions);
  else jar.delete(DEVICE_COOKIE);
}
