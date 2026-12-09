"use client";

import { PixelBreakout } from "@/components/PixelBreakout";

export function Play() {
  return (
    <section className="section play-section" id="play" aria-labelledby="play-heading">
      <div className="wrap play-wrap">
        <h2 id="play-heading" className="sr-only">
          Hello World
        </h2>
        <div className="play-stage">
          <PixelBreakout
            lines={["Hello", "World"]}
            caption="Break it if you can. It still ships."
            startingLives={3}
            autoPlay
            panelClassName="breakout-panel-play"
          />
        </div>
      </div>
    </section>
  );
}
