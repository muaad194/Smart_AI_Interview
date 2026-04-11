'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { mappings } from '@/constants'

const techIconBaseURL = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons";

const normalizeTechName = (tech: string) => {
    const key = tech.toLowerCase().replace(/\.js$/, "").replace(/\s+/g, "");
    return mappings[key as keyof typeof mappings];
};

const getTechIconUrl = (tech: string) => {
    const normalized = normalizeTechName(tech);
    if (!normalized) return "/tech.svg";
    return `${techIconBaseURL}/${normalized}/${normalized}-original.svg`;
};

const TechIcon = ({ tech }: { tech: string }) => {
    const [src, setSrc] = useState(() => getTechIconUrl(tech));

    return (
        <Image
            src={src}
            alt={tech}
            width={100}
            height={100}
            className="size-5"
            onError={() => setSrc("/tech.svg")}
        />
    );
};

const DisplayTechIcon = ({ techStack }: { techStack: string[] }) => {
    if (!techStack || techStack.length === 0) return null;

    return (
        <div className="flex flex-row">{techStack.slice(0, 3).map((tech, index) => (
            <div key={tech} className={cn("relative group bg-dark-300 rounded-full p-2 flex-center", index > 0 && "-ml-3")}>
                <span className="tech-tooltip">{tech}</span>
                <TechIcon tech={tech} />
            </div>
        ))}</div>
    )
}

export default DisplayTechIcon