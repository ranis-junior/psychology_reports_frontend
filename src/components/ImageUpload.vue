<script setup>
import {ref} from 'vue';

const props = defineProps({
  showPreview: {
    type: Boolean,
    default: false,
  },
})

const emits = defineEmits(['selectedFile'])

const fileInput = ref(null);
const previewUrl = ref(null);
const dragOver = ref(false);
const errorMessage = ref(null);
const selectedFile = ref(null);

// Aciona o input de arquivo
const triggerFileInput = () => {
  fileInput.value.click();
};

// Manipula seleção de arquivo
const handleFileChange = (e) => {
  const file = e.target.files[0];
  processImage(file);
};

// Manipula drag and drop
const handleDrop = (e) => {
  dragOver.value = false;
  const file = e.dataTransfer.files[0];
  processImage(file);
};

// Processa a imagem
const processImage = (file) => {
  errorMessage.value = null;
  if (!file) return;

  // Validação básica
  if (!file.type.match('image.*')) {
    errorMessage.value = 'Por favor, selecione um arquivo de imagem válido';
    return;
  }

  // Limite de tamanho (2MB)
  if (file.size > 2 * 1024 * 1024) {
    errorMessage.value = 'A imagem deve ter menos de 2MB';
    return;
  }
  selectedFile.value = file;

  // Cria preview
  const reader = new FileReader();
  reader.onload = (e) => {
    if (props.showPreview) {
      previewUrl.value = e.target.result;
    }
    dragOver.value = false;
    emits('selectedFile', {file, dataURL: e.target.result});
  };
  reader.readAsDataURL(file);
};

// Remove imagem selecionada
const removeImage = () => {
  previewUrl.value = null;
  selectedFile.value = null;
  fileInput.value.value = '';
};

// Expõe o arquivo selecionado para o componente pai
defineExpose({
  getFile: () => selectedFile.value,
  clearFile: removeImage
});
</script>

<template>
  <div class="image-upload">
    <!-- Input de arquivo oculto -->
    <input
        type="file"
        ref="fileInput"
        accept="image/*"
        @change="handleFileChange"
        style="display: none"
    />

    <div v-if="showPreview">
      <!-- Área de upload -->
      <div
          v-if="!previewUrl"
          class="upload-area"
          @click="triggerFileInput"
          @dragover.prevent="dragOver = true"
          @dragleave="dragOver = false"
          @drop.prevent="handleDrop"
          :class="{ 'drag-over': dragOver }"
      >
        <p>Arraste uma imagem ou clique para selecionar</p>
      </div>

      <!-- Pré-visualização -->
      <div v-else class="preview-container">
        <img :src="previewUrl" alt="Pré-visualização" class="preview-image"/>
        <div class="preview-actions">
          <button @click="triggerFileInput">Alterar</button>
          <button @click="removeImage">Remover</button>
        </div>
      </div>
    </div>
    <div v-else>
      <div
          class="upload-area"
          @click="triggerFileInput"
          @dragover.prevent="dragOver = true"
          @dragleave="dragOver = false"
          @drop.prevent="handleDrop"
          :class="{ 'drag-over': dragOver }"
      >
        <p>Arraste uma imagem ou clique para selecionar</p>
      </div>
    </div>

    <!-- Mensagens de erro -->
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>
  </div>
</template>

<style scoped>
.image-upload {
  max-width: 500px;
  margin: 0 auto;
}

.upload-area {
  border: 2px dashed #ccc;
  border-radius: 8px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.upload-area:hover,
.drag-over {
  border-color: #42b983;
  background-color: #dddddd;
}

.preview-container {
  position: relative;
  margin-top: 1rem;
}

.preview-image {
  max-width: 100%;
  max-height: 300px;
  display: block;
  margin: 0 auto;
  border-radius: 8px;
}

.preview-actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-top: 1rem;
}

.preview-actions button {
  padding: 0.5rem 1rem;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.preview-actions button:last-child {
  background: #ff6b6b;
}

.error-message {
  color: #ff6b6b;
  margin-top: 0.5rem;
  text-align: center;
}
</style>