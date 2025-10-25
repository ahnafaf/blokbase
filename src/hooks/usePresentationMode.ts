import { useState, useCallback } from 'react';

export const usePresentationMode = (tilesCount: number) => {
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const enterPresentationMode = useCallback(() => {
    setIsPresentationMode(true);
    setCurrentSlide(0);
  }, []);

  const exitPresentationMode = useCallback(() => {
    setIsPresentationMode(false);
  }, []);

  const nextSlide = useCallback(() => {
    if (currentSlide < tilesCount - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  }, [currentSlide, tilesCount]);

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  }, [currentSlide]);

  return {
    isPresentationMode,
    currentSlide,
    enterPresentationMode,
    exitPresentationMode,
    nextSlide,
    prevSlide
  };
};