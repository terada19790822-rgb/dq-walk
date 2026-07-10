/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { DQBox, DQButton } from "./DQBox";
import { motion, AnimatePresence } from "motion/react";
import { Trophy, Award } from "lucide-react";

interface LevelUpModalProps {
  level: number;
  onClose: () => void;
  type: "levelUp" | "conquest";
  prefectureName?: string;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  level,
  onClose,
  type,
  prefectureName = "",
}) => {
  const [typedLines, setTypedLines] = useState<string[]>([]);
  const lines = type === "levelUp" 
    ? [
        "テッテレー！",
        "勇者は レベルアップした！",
        `レベルが ${level} に あがった！`,
        "ちからが ４ あがった！",
        "すばやさが ３ あがった！",
        "みのまもりが ５ あがった！",
        "最大ＭＰが ２ あがった！"
      ]
    : [
        "ファンファーレ！",
        `なんと ${prefectureName} の おみやげを 全て集めた！`,
        `「${prefectureName} を 完全制覇した！」`,
        "勇者の名声が 全国に轟き渡る！",
        "王冠の紋章 を 手に入れた！"
      ];

  useEffect(() => {
    // Typewriter effect line by line
    setTypedLines([]);
    let currentLineIdx = 0;
    
    const interval = setInterval(() => {
      if (currentLineIdx < lines.length) {
        setTypedLines((prev) => [...prev, lines[currentLineIdx]]);
        currentLineIdx++;
      } else {
        clearInterval(interval);
      }
    }, 600);

    return () => clearInterval(interval);
  }, [type, level, prefectureName]);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="w-full max-w-md"
        >
          <DQBox type="blue" className="overflow-hidden border-4 border-[#d4af37]" title={type === "levelUp" ? "LEVEL UP!" : "CONQUERED!"}>
            <div className="flex flex-col items-center py-6 text-center">
              {/* Icon Animation */}
              <motion.div
                animate={{
                  rotate: [0, 10, -10, 10, 0],
                  scale: [1, 1.2, 1.2, 1, 1],
                }}
                transition={{ repeat: Infinity, duration: 2, repeatDelay: 1 }}
                className="mb-4 text-[#d4af37]"
              >
                {type === "levelUp" ? (
                  <Trophy className="w-16 h-16 filter drop-shadow-[0_0_10px_rgba(212,175,55,0.6)]" />
                ) : (
                  <Award className="w-16 h-16 text-[#e5c158] filter drop-shadow-[0_0_10px_rgba(229,193,88,0.6)]" />
                )}
              </motion.div>

              {/* Message Box */}
              <div className="w-full min-h-[220px] bg-black/60 border border-white/20 p-4 rounded text-left space-y-2 mb-6 font-mono text-base tracking-wider leading-relaxed">
                {typedLines.map((line, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className={idx === 2 ? "text-[#d4af37] font-bold" : "text-white"}
                  >
                    {idx === 0 ? "＊" : "　"}{line}
                  </motion.p>
                ))}
              </div>

              <DQButton variant="dq" className="w-full text-base py-3" onClick={onClose}>
                おわる（たたかいを続ける）
              </DQButton>
            </div>
          </DQBox>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
