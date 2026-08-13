<script setup>
import {computed, onMounted, ref, useTemplateRef, watch} from "vue";
import Sortable from 'sortablejs';
import {useProgramUpload} from "@/stores/programUpload.js";
import {storeToRefs} from "pinia";
import {searchImages} from "@/services/googleImage.js";

const queryingImage = ref(false)
const uploadingImages = ref(false)
const generatingMergedPDF = ref(false)
const errorAlert = ref(false)

const errorCode = ref(null)
const files = ref(null);
const filesList = ref([])
const listRef = ref(null)
const imagesFromGoogle = ref([])
const btnShowImageSearch = ref(null)
const imageNameToSearch = ref(null)
let searchDebounceHandler = null
let imageSearchCounter = 1
let doneFn = null
const selectedImages = computed(() => {
  return imagesFromGoogle.value.filter(item => item.selected)
})

const programUploadStore = useProgramUpload()

let {
  deletePrograms,
  uploadProgramsPDF,
  uploadProgramsImageURL,
  uploadProgramsImage,
  generateMergedPDFs,
  loadProgramsFromPsychologistId,
  duplicateProgram
} = programUploadStore

let {programs} = storeToRefs(programUploadStore)
watch(programs, async (newState, _) => {
  if (newState.length === 0) {
    return
  }
  const newFiles = []
  for (const program of programs.value) {
    const file = {
      file: null,
      loading: false,
      filename: program.filename,
      name: program.name,
      id: program.id,
      cover: program.cover,
      pdf: program.pdf,
      sequence: program.sequence,
    }
    newFiles.push(file);
  }
  filesList.value = newFiles;
})

watch(files, async (newState, _) => {
  if (newState.length === 0) {
    return
  }
  files.value = []
  for (let i = 0; i < newState.length; i++) {
    let filename = newState[i].name.split(".").at(-1).toLowerCase()
    if (newState[i] && !['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg'].includes(filename)) {
      alert('Somente arquivos nos formatos: PDF, DOC ou DOCX.')
      return
    }
  }

  for (let i = 0; i < newState.length; i++) {
    filesList.value.push({
      file: newState[i],
      loading: true,
      filename: null,
      name: null,
      id: null,
      cover: null,
      pdf: null,
      sequence: null,
    });
  }
  const imageFiles = newState.filter(item => item.type.startsWith('image'))
  const docFiles = newState.filter(item => !item.type.startsWith('image'))
  let savedFiles = []
  if (docFiles.length > 0) {
    const result = await uploadProgramsPDF(1, docFiles)
    savedFiles = savedFiles.concat(result);
  }
  if (imageFiles.length > 0) {
    const result = await uploadProgramsImage(1, imageFiles)
    savedFiles = savedFiles.concat(result);
  }


  for (const file of newState) {
    const filename = file.name.slice(0, file.name.lastIndexOf('.')).toLowerCase()
    const savedFile = savedFiles.filter(f => f.filename.toLowerCase() === filename)[0]
    const previewFileObj = filesList.value.filter(f => f.file === file)[0]
    previewFileObj.cover = savedFile.cover
    previewFileObj.pdf = savedFile.pdf
    previewFileObj.sequence = savedFile.sequence
    previewFileObj.id = savedFile.id
    previewFileObj.filename = savedFile.filename
    previewFileObj.name = savedFile.name
    previewFileObj.loading = true
  }
})

onMounted(async () => {
  Sortable.create(listRef.value.$el, {
    animation: 150,
    onEnd(evt) {
      const newFiles = [...filesList.value]
      const oldIndex = evt.oldIndex;
      const newIndex = evt.newIndex;

      const oldvalue = newFiles[oldIndex];
      const newvalue = newFiles[newIndex];

      const oldSequence = oldvalue.sequence;
      oldvalue.sequence = newvalue.sequence;
      newvalue.sequence = oldSequence

      newFiles[oldIndex] = newvalue;
      newFiles[newIndex] = oldvalue;
      filesList.value = newFiles;
    }
  })

  try {
    await loadProgramsFromPsychologistId(1)
  } catch (error) {
    if (error.status !== 404) {
      console.error(error)
    }
  }
})

const removeFile = async (index) => {
  let program = filesList.value[index];
  if (program.id) {
    program.loading = true;
    try {
      await deletePrograms(program.id);
      const newFiles = [...filesList.value]
      newFiles.splice(index, 1)
      for (let i = index; i < newFiles.length; i++) {
        newFiles[i].sequence = i;
      }
      filesList.value = newFiles;
      await loadProgramsFromPsychologistId(1)
    } catch (error) {
      if (error.status !== 404) {
        console.error(error)
        errorAlertPatientRecord.value = true
        errorCode.value = error.status
      }
    } finally {
      program.loading = false;
    }
  }
}
const duplicateFile = async (index) => {
  const fileToDuplicate = filesList.value[index]
  await duplicateProgram(fileToDuplicate.id)
  await loadProgramsFromPsychologistId(1)
}

const mergePDFsAndDownload = async () => {
  generatingMergedPDF.value = true
  const values = filesList.value.map(item => ({
    id: item.id,
    name: item.name,
    sequence: item.sequence,
  }))
  let mergedPDF = await generateMergedPDFs(1, values)
  await loadProgramsFromPsychologistId(1)
  await downloadPDF(mergedPDF.pdf, mergedPDF.filename)
  generatingMergedPDF.value = false
}

const downloadPDF = async (pdf_url, filename) => {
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

const searchGoogleImage = async (text, counter) => {
  try {
    let result = await searchImages(text, counter)
    return result.items.map(item => ({
      link: item.link,
      thumbnail: item.image.thumbnailLink,
      selected: false,
    }))
  } catch (error) {
    throw error
  }
}

const searchFakerImage = async (text, counter) => {
  let result = []
  for (let i = 0; i < 10; i++) {
    let link = 'https://picsum.photos/300/150?random'
    await sleep(150)
    result.push({
      link,
      thumbnail: link,
      selected: false,
    })
  }
  return result
}

const onInputSearchImage = async (text) => {
  if (!text) {
    clearSearchData()
  }
  clearInterval(searchDebounceHandler)
  if (!text) {
    imagesFromGoogle.value = []
    return
  }
  searchDebounceHandler = setTimeout(async () => {
    imagesFromGoogle.value = await searchGoogleImage(text, imageSearchCounter)
    // imagesFromGoogle.value = await searchFakerImage(text, imageSearchCounter)
    doneFn('ok')
  }, 1000)
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function load({done}) {
  doneFn = done
  if (!imageNameToSearch.value) {
    done('empty')
    return
  }
  queryingImage.value = true
  imageSearchCounter += 10
  // const result = await searchFakerImage(imageNameToSearch.value)
  const result = await searchGoogleImage(imageNameToSearch.value, imageSearchCounter)
  imagesFromGoogle.value = imagesFromGoogle.value.concat(result)
  done('ok')
  queryingImage.value = false
}

const clearSearchData = () => {
  clearInterval(searchDebounceHandler)
  imagesFromGoogle.value = []
  imageNameToSearch.value = ''
  imageSearchCounter = 1
  searchDebounceHandler = null
  uploadingImages.value = false
}
const uploadImagesAndGeneratePDF = async () => {
  try {
    uploadingImages.value = true
    const images = selectedImages.value.map(v => v.link)
    await uploadProgramsImageURL(1, images)
    clearSearchData()
    await loadProgramsFromPsychologistId(1)

  } catch (error) {
    console.error(error)
    errorAlert.value = true
    errorCode.value = error.status
    throw error
  } finally {
    uploadingImages.value = false
  }
}

</script>

<template>
  <div>
    <v-file-upload
        multiple
        v-model="files"
        clearable
        show-size
        density="default"
        title="Arraste seu arquivo aqui"
    >
      <template #item>
        <div/>
      </template>
    </v-file-upload>
    <v-divider/>
    <div class="d-flex justify-center pt-2">
      <v-btn
          size="large"
          color="secondary"
          append-icon="mdi-image-search-outline"
          variant="elevated"
          ref="btnShowImageSearch"
      >Google Imagem
      </v-btn>
      <v-dialog :activator="btnShowImageSearch" @afterLeave="clearSearchData">
        <template v-slot:default="{ isActive }">
          <v-card
              prepend-icon="mdi-image"
              title="Selecione uma foto"
              :loading="uploadingImages"
          >
            <div>
              <v-alert
                  v-model="errorAlert"
                  border="start"
                  border-color="black"
                  icon="mdi-alert-circle-outline"
                  type="error"
                  prominent
                  elevation="2"
                  class="mx-2 mb-5 py-0"
                  closable
              >
                Houve um erro ao salvar. Código: {{ errorCode }}
              </v-alert>
            </div>
            <div class="px-2">
              <v-text-field v-model="imageNameToSearch" label="Digite sua pesquisa..."
                            :clearable="!queryingImage && !uploadingImages"
                            @click:clear="clearSearchData"
                            @input="_ => onInputSearchImage(imageNameToSearch)" append-inner-icon="mdi-image-search"
                            variant="outlined"
                            rounded/>
            </div>
            <v-divider class="my-2"/>
            <div style="position: relative">
              <v-infinite-scroll :height="400" :items="imagesFromGoogle" @load="load">
                <v-overlay
                    :model-value="uploadingImages"
                    class="align-center justify-center"
                    contained
                    persistent>
                  <v-progress-circular
                      color="primary"
                      size="64"
                      indeterminate
                  ></v-progress-circular>
                </v-overlay>
                <v-row dense class="px-2 mx-xl-6">
                  <template v-for="(item, i) in imagesFromGoogle" :key="item.thumbnail">
                    <v-col lg="2" md="3" cols="6"
                           class="d-flex">
                      <v-card class="w-100 card" @click="() => item.selected = !item.selected">
                        <div>
                          <v-img :id="`search_image_${i}`" rounded height="150"
                                 :src="item.link" :data-selected="item.selected"/>
                          <div v-if="item.selected" style="position: absolute; bottom: 0.5rem; right: 0.5rem">
                            <v-icon size="25" color="success">mdi-check-circle</v-icon>
                          </div>
                        </div>
                      </v-card>
                    </v-col>
                  </template>
                </v-row>
              </v-infinite-scroll>
            </div>
            <template v-slot:actions>
              <div>
                <v-btn
                    class="ml-auto"
                    text="Selecionar"
                    :disabled="selectedImages.length == 0 || uploadingImages"
                    @click="() =>{
                      uploadImagesAndGeneratePDF()
                      .then(_ => isActive.value = false)
                    }"
                ></v-btn>
                <v-btn
                    class="ml-auto"
                    text="Fechar"
                    :loading="uploadingImages"
                    @click="() => {
                      isActive.value = false
                      clearSearchData()
                  }"
                ></v-btn>
              </div>
            </template>
          </v-card>
        </template>
      </v-dialog>
    </div>
    <div class="d-flex flex-column align-center">
      <div class="process-btn-container">
        <v-btn append-icon="mdi-file-pdf-box"
               density="compact" rounded
               variant="outlined"
               :loading="generatingMergedPDF"
               :disabled="generatingMergedPDF || filesList.length === 0"
               @click="mergePDFsAndDownload"
               style="flex: 1">
          <h2><b>Gerar PDF Unificado</b></h2>
        </v-btn>
      </div>
    </div>
    <v-divider/>

    <div class="upload-container">
      <v-overlay
          :model-value="generatingMergedPDF"
          class="align-center justify-center"
          contained
          persistent>
        <v-progress-circular
            color="primary"
            size="64"
            indeterminate
        ></v-progress-circular>
      </v-overlay>
      <v-row dense class="px-2 mx-xl-6" ref="listRef">
        <v-col lg="2" md="3" cols="6" v-for="(file, i) in filesList" :key="file.name" class="d-flex">
          <v-card
              color="#EFF6FF  "
              variant="elevated"
              style="border: 1px solid #777777"
              class="mx-sm-0 mx-md-2 mx-lg-8 flex-grow-1"
          >
            <v-card-title class="text-overline text-lowercase">
              {{ file.filename }}.pdf
            </v-card-title>
            <v-card-item>
              <v-overlay
                  :model-value="file.loading"
                  class="align-center justify-center"
                  contained
              >
                <v-progress-circular indeterminate :size="128" :width="10" color="#8200EA"></v-progress-circular>
              </v-overlay>
              <div v-if="!file.cover" :id="`preview_${i}`" class="preview">
                <v-img
                    src="pdf.png"/>
              </div>
              <div v-else class="preview">
                <v-img
                    @loadstart="() => file.loading = true" @load="() => file.loading = false"
                    cover
                    :src="file.cover"
                ></v-img>
              </div>
            </v-card-item>

            <v-card-actions>
              <div style="width: 100%;display: flex"
                   class="justify-lg-space-around justify-md-space-between justify-sm-center">
                <v-btn @click="() => removeFile(i)">
                  Remover
                </v-btn>
                <v-btn @click="duplicateFile(i)">
                  Duplicar
                </v-btn>
              </div>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </div>
  </div>
</template>
<style scoped>
.upload-container {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap; /* importante para permitir quebrar linha */
  position: relative;
}


.preview {
  height: 250px;
  box-sizing: border-box;

  display: flex;
  align-items: center;
  justify-content: center;
  justify-items: center;
  overflow: hidden;
}

:deep(.preview canvas) {
  height: 100%;
  width: auto;
}

.process-btn-container {
  display: flex;
  flex-flow: row;
  width: 75%;
  justify-content: center;
  margin-top: 1rem;
  margin-bottom: 0.5rem;
}

@media (max-width: 600px) {
  .process-btn-container {
    flex-direction: column;
    width: 100%;
    align-content: center;
    margin-top: 2rem;
    margin-bottom: 1rem;
  }
}

@media (min-width: 1024px) {
  .process-btn-container {
    width: 35%;
  }
}

:deep(.v-btn) {
  min-height: 50px;
}

.card {
  user-select: none;
  transition: 0.3s;
  border: 1px solid var(--color-border);
}

.card:hover {
  transition: 0.3s;
  transform: scale(1.03);
  box-shadow: 2px 4px 15px var(--vt-c-black)
}

.card:active {
  transition: 0.3s;
  transform: scale(0.95) rotate(3deg);
  box-shadow: 6px 4px 7px #777777;
}
</style>