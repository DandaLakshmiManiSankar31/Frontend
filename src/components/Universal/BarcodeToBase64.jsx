import Barcode from "react-barcode";
import { createRoot } from "react-dom/client";

export const BarcodeToBase64 = (value) => {
  return new Promise((resolve, reject) => {
    // Create a temporary div to render the barcode
    const tempDiv = document.createElement("div");
    tempDiv.style.position = "absolute";
    tempDiv.style.left = "-9999px"; // Hide the div
    document.body.appendChild(tempDiv);

    // Render the Barcode component inside the temporary div using createRoot
    const root = createRoot(tempDiv);
    const barcodeElement = <Barcode value={value} renderer="canvas" />;

    root.render(barcodeElement);

    setTimeout(() => {
      try {
        // Find the canvas element inside the tempDiv
        const canvas = tempDiv.querySelector("canvas");
        if (!canvas) {
          reject("Canvas not found in barcode rendering.");
          return;
        }

        // Convert canvas to Base64 string
        const base64String = canvas.toDataURL("image/png");
        resolve(base64String);
      } catch (error) {
        reject(`Error generating Base64: ${error}`);
      } finally {
        // Clean up the temporary div
        root.unmount();
        document.body.removeChild(tempDiv);
      }
    }, 100); // Allow some time for the Barcode component to render
  });
};
