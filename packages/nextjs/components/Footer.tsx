import { SwitchTheme } from "~~/components/SwitchTheme";

/**
 * Site footer
 */
export const Footer = () => {
  return (
    <div className="min-h-0 py-5 px-1 mb-11 lg:mb-0">
      <div className="fixed flex justify-between items-center w-full z-10 p-4 bottom-0 left-0 pointer-events-none">
        <div className="flex flex-col md:flex-row gap-2 pointer-events-auto">
          <span className="font-mono text-xs text-base-content/60">Built on Base</span>
        </div>
        <SwitchTheme className="pointer-events-auto" />
      </div>
    </div>
  );
};
