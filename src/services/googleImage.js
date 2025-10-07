const API_KEY = "AIzaSyDel_VLbBx98SPptGyVa-bngEzIKXwrXw4";
const CX = "a3ed0b96ce19245c1";

async function searchImages(text, startIndex = 1) {
    let query = `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(text)}&cx=${CX}&key=${API_KEY}&searchType=image&num=10&start=${startIndex}&lr=lang_pt&cr=countryBR&gl=br&hl=pt-BR&filter=1&safe=off`
    let response = await fetch(query);
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw {
            status: response.status,
            data: errorData,
            message: errorData.message || `Erro HTTP! Status: ${response.status}`
        };
    }
    return response.json();

}

export {searchImages}