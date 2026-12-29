import { useState } from "react";

/** บอกว่าอันดับเพิ่งขยับขึ้น เพื่อให้รายการที่แซงลอยอยู่เหนือรายการอื่นระหว่างเลื่อน */
export function useIsRising(index: number) {
  const [prevIndex, setPrevIndex] = useState(index);
  const [isRising, setIsRising] = useState(false);

  if (index !== prevIndex) {
    setPrevIndex(index);
    setIsRising(index < prevIndex);
  }

  return { isRising, clearRising: () => setIsRising(false) };
}
