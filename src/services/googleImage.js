const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY
const CX = import.meta.env.VITE_GOOGLE_SEARCH_ENGINE_ID

async function searchImages(text, startIndex = 1) {
    const params = new URLSearchParams({
        q: text, cx: CX, key: API_KEY, searchType: 'image', num: 10,
        start: startIndex, lr: 'lang_pt', cr: 'countryBR', gl: 'br',
        hl: 'pt-BR', filter: 1, safe: 'off',
    })
    const response = await fetch(`https://www.googleapis.com/customsearch/v1?${params}`)
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw {
            status: response.status,
            data: errorData,
            message: errorData.message || `Erro HTTP! Status: ${response.status}`
        }
    }
    return response.json()
}

export {searchImages}
