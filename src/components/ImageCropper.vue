<script setup>
import {CircleStencil, Cropper} from "vue-advanced-cropper";
import 'vue-advanced-cropper/dist/style.css'
import 'vue-advanced-cropper/dist/theme.classic.css'
import {ref} from "vue";
import ImageUpload from "@/components/ImageUpload.vue";

const emit = defineEmits(['update:croppedData'])

const imagemCortada = ref(null)
const dataURLUploaded = ref(null)

function onImageSelect({file, dataURL}) {
  console.debug('uploadedImage', file)
  dataURLUploaded.value = dataURL;
}

function change({coordinates, canvas}) {
  const circularCanvas = document.createElement('canvas');
  const ctx = circularCanvas.getContext('2d');

  circularCanvas.width = coordinates.width;
  circularCanvas.height = coordinates.height;

  // Calculate the radius and the center of the circle
  const centerX = coordinates.width / 2;
  const centerY = coordinates.height / 2;
  const radius = Math.min(coordinates.width, coordinates.height) / 2;

  // Draw circle shape
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.closePath();

  // cut image
  ctx.clip();

  ctx.drawImage(canvas, 0, 0);

  let dataURL = circularCanvas.toDataURL('image/png');
  imagemCortada.value = dataURL;

  // convert canvas to Blob
  canvas.toBlob(blob => {
    const imageUploaded = new File([blob], 'profile.jpg', {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
    emit('update:croppedData', {image: imageUploaded, dataURL})
  }, 'image/jpeg');

}
</script>

<template>
  <div class="cropper-container">
    <Cropper
        style="border: 1px solid black"
        class="cropper"
        :src="dataURLUploaded"
        auto-zoom
        :stencil-component="CircleStencil"
        @change="change"
    />
    <div class="d-flex flex-column align-center justify-space-between">
      <h2><i>Imagem Cortada</i></h2>
      <v-avatar :image="imagemCortada" size="200" class="avatar-border"/>
    </div>
  </div>
  <ImageUpload @selected-file="onImageSelect" class="mt-3"/>
</template>

<style scoped>
.cropper {
  margin: 12px !important;
  height: 350px;
  width: 40vw;
  background: #DDD;
}

.avatar-border {
  border: var(--avatar-border-dashed) var(--color-avatar-border);
  box-shadow: var(--avatar-box-shadow) var(--color-avatar-box-shadow) !important;
}

.cropper-container {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-around;
}

@media (max-width: 600px) {
  .cropper {
    height: 350px;
    width: 80vw;
  }

  .cropper-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-around;
  }
}
</style>