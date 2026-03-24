import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export const registerAnimations = () => {
    if (typeof window !== "undefined") {
        gsap.registerPlugin(ScrollTrigger);
    }
};

export const fadeInUp = (element: Element, delay: number = 0) => {
    gsap.fromTo(
        element,
        { opacity: 0, y: 50 },
        {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay,
            ease: "power3.out",
            scrollTrigger: {
                trigger: element,
                start: "top 80%",
                toggleActions: "play none none reverse",
            },
        }
    );
};

export const staggerChildren = (parent: Element, childrenSelector: string, stagger: number = 0.1) => {
    const children = parent.querySelectorAll(childrenSelector);
    gsap.fromTo(
        children,
        { opacity: 0, y: 30 },
        {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger,
            ease: "out",
            scrollTrigger: {
                trigger: parent,
                start: "top 75%",
            },
        }
    );
};

export const parallaxY = (element: Element, speed: number = 0.5) => {
    gsap.to(element, {
        y: (i, target) => -ScrollTrigger.maxScroll(window) * speed,
        ease: "none",
        scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: 0,
        },
    });
};
