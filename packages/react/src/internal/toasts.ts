import type { Toast as Base } from "@base-ui/react/toast";
import type { Toast } from "../toast.tsx";

/** What a `Toaster` listens to, for each `toast` that `createToast` made. */
export const managers = new WeakMap<Toast, ReturnType<typeof Base.createToastManager>>();
