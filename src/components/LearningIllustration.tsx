'use client';
import { useEffect, useRef, useState } from 'react';
const img = "/figma/ea9f8.svg";
const img1 = "/figma/e9876.svg";
const img2 = "/figma/e4edc.svg";
const img3 = "/figma/2ca20.svg";
const imgCircleCheck = "/figma/0710a.svg";
const imgSparkles = "/figma/05747.svg";
export default function LearningIllustration() {
const ref = useRef<HTMLDivElement>(null);
const [scale, setScale] = useState(1);
useEffect(() => { const element = ref.current; if (!element) return; const observer = new ResizeObserver(entries => setScale(entries[0].contentRect.width / 602)); observer.observe(element); return () => observer.disconnect(); }, []);
return <div ref={ref} className="learning-illustration" role="img" aria-label="Математикийн дасгал: x² − 5x + 6 = 0. Зөв хариу: x = 2, x = 3."><div className="illustration-canvas" style={{ transform: `scale(${scale})` }} data-node-id="3:5459" data-name="Суралцах эвлүүлэг">
            <div className="absolute bg-[#254ff0] content-stretch flex flex-col h-[470px] items-start left-[34px] overflow-clip rounded-[24px] top-0 w-[568px]" data-node-id="3:5460" data-name="Академик зураглал">
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-0 w-[568px]" data-node-id="3:5461" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-[42px] w-[568px]" data-node-id="3:5462" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-[84px] w-[568px]" data-node-id="3:5463" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-[126px] w-[568px]" data-node-id="3:5464" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-[168px] w-[568px]" data-node-id="3:5465" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-[210px] w-[568px]" data-node-id="3:5466" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-[252px] w-[568px]" data-node-id="3:5467" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-[294px] w-[568px]" data-node-id="3:5468" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-[336px] w-[568px]" data-node-id="3:5469" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-[378px] w-[568px]" data-node-id="3:5470" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-[420px] w-[568px]" data-node-id="3:5471" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-px left-0 top-[462px] w-[568px]" data-node-id="3:5472" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-0 top-0 w-px" data-node-id="3:5473" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[42px] top-0 w-px" data-node-id="3:5474" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[84px] top-0 w-px" data-node-id="3:5475" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[126px] top-0 w-px" data-node-id="3:5476" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[168px] top-0 w-px" data-node-id="3:5477" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[210px] top-0 w-px" data-node-id="3:5478" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[252px] top-0 w-px" data-node-id="3:5479" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[294px] top-0 w-px" data-node-id="3:5480" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[336px] top-0 w-px" data-node-id="3:5481" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[378px] top-0 w-px" data-node-id="3:5482" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[420px] top-0 w-px" data-node-id="3:5483" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[462px] top-0 w-px" data-node-id="3:5484" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[504px] top-0 w-px" data-node-id="3:5485" data-name="Дэвтрийн шугам" />
              <div className="absolute bg-[rgba(255,255,255,0.08)] h-[470px] left-[546px] top-0 w-px" data-node-id="3:5486" data-name="Дэвтрийн шугам" />
              <div className="absolute left-[215px] size-[245px] top-[120px]" data-node-id="3:5488" data-name="Тойрог">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={img} />
              </div>
              <div className="absolute flex h-[247.312px] items-center justify-center left-[159px] top-[30.68px] w-[353.162px]" data-node-id="3:5489">
                <div className="-rotate-28 flex-none">
                  <div className="h-[94px] relative w-[350px]" data-name="Орбит">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={img1} />
                  </div>
                </div>
              </div>
              <p className="[word-break:break-word] absolute font-sans font-semibold leading-[normal] left-[254px] not-italic text-[112px] text-white top-[145px] tracking-[-8px] whitespace-nowrap" data-node-id="3:5490">
                x²
              </p>
              <div className="absolute left-[443px] size-[20px] top-[139px]" data-node-id="3:5491" data-name="Цэг">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={img2} />
              </div>
              <div className="absolute flex h-[75.138px] items-center justify-center left-[40px] top-[85.49px] w-[76.678px]" data-node-id="3:5492">
                <div className="-rotate-12 flex-none">
                  <p className="[word-break:break-word] font-sans font-normal leading-[normal] not-italic relative text-[#dbf76c] text-[52px] whitespace-nowrap">Аа</p>
                </div>
              </div>
              <div className="absolute left-[455px] size-[60px] top-[45px]" data-node-id="3:5493" data-name="Оч">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={img3} />
              </div>
            </div>
            <div className="absolute flex h-[218.242px] items-center justify-center left-0 top-[274.28px] w-[352.774px]" data-node-id="3:5494">
              <div className="-rotate-4 flex-none">
                <div className="bg-white content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[24px] relative rounded-[16px] shadow-[0px_16px_48px_0px_rgba(20,35,31,0.09)] w-[340px]" data-name="Дасгалын жишээ">
                  <div className="[word-break:break-word] content-stretch flex items-start justify-between leading-[normal] not-italic overflow-clip relative shrink-0 text-[12px] w-full whitespace-nowrap" data-node-id="3:5495" data-name="Асуултын төрөл">
                    <p className="font-sans font-semibold relative shrink-0 text-[#254ff0]" data-node-id="3:5496">
                      МАТЕМАТИК
                    </p>
                    <p className="font-sans font-normal relative shrink-0 text-[#6b746e]" data-node-id="3:5497">
                      01 / 10
                    </p>
                  </div>
                  <div className="[word-break:break-word] font-sans font-semibold leading-[0] not-italic relative shrink-0 text-[20px] text-black w-full" data-node-id="3:5498">
                    <p className="leading-[1.4] mb-0">x² − 5x + 6 = 0</p>
                    <p className="leading-[1.4]">Тэгшитгэлийн язгуурыг ол.</p>
                  </div>
                  <div className="bg-[#eef5e9] content-stretch flex gap-[12px] items-center overflow-clip p-[12px] relative rounded-[8px] shrink-0 w-full" data-node-id="3:5499" data-name="Зөв хариу">
                    <div className="relative shrink-0 size-[20px]" data-node-id="3:6240" data-name="circle-check">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCircleCheck} />
                    </div>
                    <p className="[word-break:break-word] font-sans font-semibold leading-[normal] not-italic relative shrink-0 text-[#34734e] text-[15px] whitespace-nowrap" data-node-id="3:5501">
                      x = 2, x = 3
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute flex h-[87.912px] items-center justify-center left-[347.28px] top-[420px] w-[225.177px]" data-node-id="3:5502">
              <div className="flex-none rotate-5">
                <div className="bg-[#dbf76c] content-stretch flex gap-[12px] items-center overflow-clip p-[16px] relative rounded-[12px] w-[220px]" data-name="Ахицын наалт">
                  <div className="relative shrink-0 size-[20px]" data-node-id="3:6243" data-name="sparkles">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgSparkles} />
                  </div>
                  <div className="[word-break:break-word] content-stretch flex flex-col font-sans font-normal gap-[3px] items-start leading-[normal] not-italic overflow-clip relative shrink-0 text-black whitespace-nowrap" data-node-id="3:5504" data-name="Урам">
                    <p className="relative shrink-0 text-[16px]" data-node-id="3:5505">
                      Чи чадна!
                    </p>
                    <p className="relative shrink-0 text-[12px]" data-node-id="3:5506">
                      Нэг асуултаар илүү ойр.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div></div>;
}



