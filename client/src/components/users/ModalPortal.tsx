import type { ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * เนื้อหาหน้า users อยู่ในชั้น z-10 ใต้ header และแถบเมนูมือถือ
 * popup จึงต้องย้ายออกมาไว้ที่ body เพื่อไม่ให้ถูกบัง
 */
const ModalPortal = ({ children }: { children: ReactNode }) =>
  createPortal(
    <div className="relative z-50 font-['Anuphan',system-ui,sans-serif] text-[#1f2433] antialiased">
      {children}
    </div>,
    document.body,
  );

export default ModalPortal;
