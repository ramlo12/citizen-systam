import React, { useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Renders a button that captures the ID card element and downloads as PDF.
// Accepts a compact label toggle and custom inline styles.
const DownloadPDFButton = ({ 
  citizen, 
  fileName, 
  elementId = 'admin-citizen-id-card-element', 
  buttonStyle = {},
  compact = false
}) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadPDF = async () => {
    if (!citizen) {
      alert('Citizen data is not available');
      return;
    }

    setIsGenerating(true);

    let tempContainer = null;
    try {
      // Find the card element
      let cardElement = document.getElementById(elementId);
      if (!cardElement) {
        // Try alternative selector
        const altElement = document.querySelector('.citizen-id-card.modern-style');
        if (!altElement) {
          alert('ID card element not found');
          setIsGenerating(false);
          return;
        }
        cardElement = altElement;
      }

      // Get the actual card element (might be inside a wrapper)
      let actualCard = cardElement.querySelector('.citizen-id-card.modern-style');
      if (!actualCard) {
        actualCard = cardElement;
      }

      // Create a temporary container - MUST be visible for html2canvas to work
      tempContainer = document.createElement('div');
      tempContainer.style.position = 'fixed';
      tempContainer.style.left = '-10000px'; // Off-screen but visible
      tempContainer.style.top = '0';
      tempContainer.style.width = '323.39px';
      tempContainer.style.height = '204px';
      tempContainer.style.overflow = 'visible';
      tempContainer.style.backgroundColor = '#e0e7ff';
      tempContainer.style.zIndex = '99999';
      tempContainer.style.pointerEvents = 'none';
      // DO NOT set visibility: hidden - html2canvas needs it visible!
      
      // Clone the card deeply
      const cardClone = actualCard.cloneNode(true);
      cardClone.classList.add('no-pattern');
      
      // Remove ::before pseudo-element gradients by ensuring no-pattern class works
      // The CSS already has .no-pattern::before { display: none; }
      
      // Disable all gradients and patterns that might cause canvas issues
      const qrPatterns = cardClone.querySelectorAll('.qr-pattern');
      qrPatterns.forEach(el => {
        el.classList.add('no-gradient');
        el.style.background = '#1e293b';
        el.style.backgroundImage = 'none';
      });
      
      const signatureLines = cardClone.querySelectorAll('.signature-line-new');
      signatureLines.forEach(el => {
        el.style.background = 'transparent';
        el.style.backgroundImage = 'none';
        el.style.borderBottom = '0.5px solid #1e40af';
      });
      
      // Reset all transform and positioning styles - REPLACE gradient with solid color
      cardClone.style.cssText = `
        width: 323.39px !important;
        height: 204px !important;
        transform: none !important;
        transform-origin: unset !important;
        margin: 0 !important;
        padding: 6px !important;
        box-sizing: border-box !important;
        position: relative !important;
        display: block !important;
        background: #e0e7ff !important;
        background-image: none !important;
        visibility: visible !important;
        opacity: 1 !important;
      `;
      
      // Remove ALL gradients and transforms from all child elements
      const allElements = cardClone.querySelectorAll('*');
      allElements.forEach(el => {
        // Remove transforms
        if (el.style.transform) {
          el.style.transform = 'none';
        }
        if (el.style.transformOrigin) {
          el.style.transformOrigin = 'unset';
        }
        // Ensure visibility
        el.style.visibility = 'visible';
        el.style.opacity = '1';
        
        // Remove ALL gradient backgrounds - check both inline and computed styles
        let bgImage = el.style.backgroundImage || '';
        
        // Try to get computed style if element might have CSS class gradients
        try {
          if (!bgImage || bgImage === 'none') {
            // Element is in DOM now, can check computed style
            const computedStyle = window.getComputedStyle(el);
            bgImage = computedStyle.backgroundImage || '';
          }
        } catch (e) {
          // If computed style fails, use inline style
        }
        
        // Remove any gradient
        if (bgImage && (bgImage.includes('gradient') || bgImage.includes('linear-gradient') || bgImage.includes('radial-gradient') || bgImage.includes('repeating-linear-gradient'))) {
          // Replace gradient with solid color based on element type
          if (el.classList.contains('status-badge-new')) {
            el.style.background = '#10b981';
            el.style.backgroundImage = 'none';
          } else if (el.classList.contains('header-divider')) {
            el.style.background = '#3b82f6';
            el.style.backgroundImage = 'none';
          } else if (el.classList.contains('photo-placeholder-new')) {
            el.style.background = '#c7d2fe';
            el.style.backgroundImage = 'none';
          } else if (el.classList.contains('id-card-type-new')) {
            el.style.background = 'transparent';
            el.style.backgroundImage = 'none';
          } else {
            // Default: use transparent
            el.style.background = 'transparent';
            el.style.backgroundImage = 'none';
          }
        }
        
        // Force remove any gradient from inline styles
        if (el.style.backgroundImage && el.style.backgroundImage.includes('gradient')) {
          el.style.backgroundImage = 'none';
        }
      });
      
      tempContainer.appendChild(cardClone);
      document.body.appendChild(tempContainer);
      
      // Force a reflow to ensure dimensions are calculated
      // eslint-disable-next-line no-unused-expressions
      tempContainer.offsetHeight;
      // eslint-disable-next-line no-unused-expressions
      cardClone.offsetHeight;
      
      // NOW that element is in DOM, remove ALL gradients from computed styles
      const allElementsInDOM = cardClone.querySelectorAll('*');
      allElementsInDOM.forEach(el => {
        try {
          const computedStyle = window.getComputedStyle(el);
          const bgImage = computedStyle.backgroundImage;
          
          if (bgImage && bgImage !== 'none' && (bgImage.includes('gradient') || bgImage.includes('linear-gradient') || bgImage.includes('radial-gradient') || bgImage.includes('repeating-linear-gradient'))) {
            // Replace gradient with solid color
            if (el.classList.contains('status-badge-new')) {
              el.style.background = '#10b981';
              el.style.backgroundImage = 'none';
            } else if (el.classList.contains('header-divider')) {
              el.style.background = '#3b82f6';
              el.style.backgroundImage = 'none';
            } else if (el.classList.contains('photo-placeholder-new')) {
              el.style.background = '#c7d2fe';
              el.style.backgroundImage = 'none';
            } else {
              el.style.background = 'transparent';
              el.style.backgroundImage = 'none';
            }
          }
        } catch (e) {
          // Ignore errors
        }
      });
      
      // Verify dimensions after DOM insertion
      const cardRect = cardClone.getBoundingClientRect();
      if (cardRect.width === 0 || cardRect.height === 0) {
        // Fallback: set explicit dimensions
        cardClone.style.width = '323.39px';
        cardClone.style.height = '204px';
      }

      // Wait for images to load and convert to base64 to avoid CORS issues
      const images = cardClone.querySelectorAll('img');
      const imagePromises = Array.from(images).map(async (img) => {
        // If image is already loaded, convert to base64
        if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
          try {
            // Convert to base64 to ensure it's available for canvas
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            img.src = canvas.toDataURL('image/png');
            return Promise.resolve();
          } catch (e) {
            // If conversion fails, continue with original src
            return Promise.resolve();
          }
        }
        
        return new Promise((resolve) => {
          const timeout = setTimeout(() => resolve(), 5000);
          
          const loadHandler = async () => {
            clearTimeout(timeout);
            try {
              // Convert loaded image to base64
              const canvas = document.createElement('canvas');
              canvas.width = img.naturalWidth || img.width || 100;
              canvas.height = img.naturalHeight || img.height || 100;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0);
              img.src = canvas.toDataURL('image/png');
            } catch (e) {
              // If conversion fails, continue
            }
            resolve();
          };
          
          img.onload = loadHandler;
          img.onerror = () => {
            clearTimeout(timeout);
            resolve(); // Continue even if image fails
          };
          
          // Force reload if needed
          if (img.src && !img.complete) {
            const src = img.src;
            // Set crossOrigin for CORS
            img.crossOrigin = 'anonymous';
            img.src = '';
            img.src = src;
          }
        });
      });
      
      await Promise.all(imagePromises);
      // Wait a bit more to ensure everything is rendered
      await new Promise(resolve => setTimeout(resolve, 800));

      // Convert to canvas with high quality
      // Make sure the element is visible and has content
      const canvas = await html2canvas(cardClone, {
        scale: 3, // Higher scale for better quality
        useCORS: true,
        allowTaint: true, // Allow taint since we converted images to base64
        logging: false,
        backgroundColor: '#e0e7ff',
        width: 323.39,
        height: 204,
        windowWidth: 323.39,
        windowHeight: 204,
        onclone: (clonedDoc) => {
          // Ensure cloned element is visible and remove ALL gradients
          const clonedCard = clonedDoc.querySelector('.citizen-id-card.modern-style');
          if (clonedCard) {
            clonedCard.style.visibility = 'visible';
            clonedCard.style.opacity = '1';
            clonedCard.style.transform = 'none';
            // Replace gradient with solid color
            clonedCard.style.background = '#e0e7ff';
            clonedCard.style.backgroundImage = 'none';
          }
          
          // Remove gradients from all elements in cloned document
          const allClonedElements = clonedDoc.querySelectorAll('*');
          allClonedElements.forEach(el => {
            const bgImage = el.style.backgroundImage || window.getComputedStyle(el).backgroundImage;
            if (bgImage && (bgImage.includes('gradient') || bgImage.includes('linear-gradient') || bgImage.includes('radial-gradient') || bgImage.includes('repeating-linear-gradient'))) {
              el.style.backgroundImage = 'none';
              // Set appropriate solid color
              if (el.classList.contains('status-badge-new')) {
                el.style.background = '#10b981';
              } else if (el.classList.contains('header-divider')) {
                el.style.background = '#3b82f6';
              } else if (el.classList.contains('qr-pattern')) {
                el.style.background = '#1e293b';
              } else if (el.classList.contains('signature-line-new')) {
                el.style.background = 'transparent';
                el.style.borderBottom = '0.5px solid #1e40af';
              } else {
                el.style.background = el.style.background || 'transparent';
              }
            }
          });
        }
      });
      
      // Verify canvas has content
      if (canvas.width === 0 || canvas.height === 0) {
        throw new Error('Canvas has zero dimensions');
      }
      
      // Check if canvas is not blank (has some non-background pixels)
      const ctx = canvas.getContext('2d');
      const imageData = ctx.getImageData(0, 0, Math.min(100, canvas.width), Math.min(100, canvas.height));
      const hasContent = imageData.data.some((pixel, index) => {
        // Check if pixel is not the background color (skip alpha channel)
        if (index % 4 === 3) return false; // Skip alpha
        return pixel !== 224 && pixel !== 231 && pixel !== 255; // Not background blue
      });
      
      if (!hasContent) {
        console.warn('Canvas appears to be blank, but continuing...');
      }

      // Calculate dimensions for PDF (ID card size: 85.60mm x 53.98mm)
      const pdfWidth = 85.60; // mm
      const pdfHeight = 53.98; // mm
      const aspectRatio = pdfWidth / pdfHeight;
      
      // Create PDF
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [pdfWidth, pdfHeight]
      });

      // Calculate image dimensions to fit PDF
      const imgWidth = pdfWidth;
      const imgHeight = pdfWidth / aspectRatio;

      // Convert canvas to image
      const imgData = canvas.toDataURL('image/png', 1.0);

      // Add image to PDF
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);

      // Generate filename
      const finalFileName = fileName || `Citizen_ID_${citizen.citizen_id}.pdf`;

      // Save PDF
      pdf.save(finalFileName);

      setIsGenerating(false);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
      setIsGenerating(false);
    } finally {
      if (tempContainer && tempContainer.parentNode) {
        tempContainer.parentNode.removeChild(tempContainer);
      }
    }
  };

  return (
    <button
      className="btn btn-secondary"
      onClick={handleDownloadPDF}
      disabled={isGenerating || !citizen}
      style={{ 
        padding: '8px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        ...buttonStyle
      }}
    >
      {isGenerating ? (
        <>
          <span>Generating...</span>
        </>
      ) : (
        <>
          <span>📥</span>
          <span>{compact ? 'Download' : 'Download PDF'}</span>
        </>
      )}
    </button>
  );
};

export default DownloadPDFButton;
