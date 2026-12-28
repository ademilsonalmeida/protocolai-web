import { useEffect, useRef } from "react";
import { useLocation, useNavigation } from "react-router";

/** Barra de carregamento e foco no conteúdo após cada troca de página, como em uma navegação comum. */
export function RouteProgress() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const isNavigating = useNavigation().state !== "idle";

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      document.getElementById("conteudo")?.focus({ preventScroll: true });
    }
  }, [pathname]);

  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-20 h-1 overflow-hidden">
      {isNavigating && <div className="pending-bar h-full w-2/5 bg-canary" />}
    </div>
  );
}
