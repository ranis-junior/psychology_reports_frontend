function truncateString(text, size) {
    if (text && text.length > size) {
        return `${text.substring(0, size)}...`
    }
    return text
}

async function calculateHashForPatient(patient) {
    if (!patient || !patient.birth_date || !patient.name) return ''
    const encoder = new TextEncoder();
    const data = encoder.encode(`${patient.id}${patient.name}`);

    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));

    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function downloadImageFromURL(url) {
    const response = await fetch(url);
    if (response.ok) {
        const blob = await response.blob();
        return new File([blob], 'profile.jpg', {
            type: 'image/jpeg',
            lastModified: Date.now(),
        })
    } else {
        throw new Error('Error occurred while fetching image.');
    }
}

async function downloadPDFFromURL(pdf_url, filename) {
    const response = await fetch(pdf_url, {mode: "cors"});
    if (!response.ok) throw new Error("Erro ao baixar PDF");

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
}

export {truncateString, calculateHashForPatient, downloadImageFromURL, downloadPDFFromURL};