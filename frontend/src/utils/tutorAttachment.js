function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Unable to read the selected file. Choose it again."));
    reader.readAsDataURL(file);
  });
}

export async function readTutorAttachment(file) {
  if (!file) return {};
  const data = await readAsDataUrl(file);
  return file.type === "application/pdf"
    ? { pdfData: data, pdfName: file.name }
    : { imageData: data, imageType: file.type };
}
