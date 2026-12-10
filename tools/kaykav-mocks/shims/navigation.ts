export const usePathname = () => (globalThis as any).__PATH__ ?? '/';
export const useRouter = () => ({ push() {}, replace() {}, refresh() {}, back() {}, prefetch() {} });
export const useSearchParams = () => new URLSearchParams((globalThis as any).__SEARCH__ ?? '');
export const redirect = () => { throw new Error('redirect'); };
export const forbidden = () => { throw new Error('forbidden'); };
export const notFound = () => { throw new Error('notFound'); };
