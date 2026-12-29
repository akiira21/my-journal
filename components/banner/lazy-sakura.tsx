"use client";

import dynamic from "next/dynamic";

// The animation code is downloaded after the page is already readable.
export default dynamic(() => import("./sakura-banner"), { ssr: false });
