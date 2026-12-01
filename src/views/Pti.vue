<script setup>
import {ref} from "vue";

const pti = ref({
  id: 1,
  id_patient: 42,
  evaluation_date: "2025-01-10T14:30:00",
  created_at: "2025-01-10T15:00:00",
  updated_at: "2025-01-10T15:00:00",

  pti_stimulus_areas: [
    {
      id: 10,
      name: "Área Cognitiva",
      id_pti: 1,
      created_at: "2025-01-10T15:10:00",
      updated_at: "2025-01-10T15:10:00",

      pti_specific_objectives_topics: [
        {
          id: 100,
          name: "Atenção e Concentração",
          id_pti_stimulus_area: 10,
          created_at: "2025-01-10T15:20:00",
          updated_at: "2025-01-10T15:20:00",

          pti_specific_objective_subtopic: [
            {
              id: 1000,
              name: "Foco sustentado",
              id_pti_specific_objectives_topics: 100,
              created_at: "2025-01-10T15:25:00",
              updated_at: "2025-01-10T15:25:00"
            },
            {
              id: 1001,
              name: "Atenção alternada",
              id_pti_specific_objectives_topics: 100,
              created_at: "2025-01-10T15:25:10",
              updated_at: "2025-01-10T15:25:10"
            }
          ]
        },
        {
          id: 101,
          name: "Memória e Processamento",
          id_pti_stimulus_area: 10,
          created_at: "2025-01-10T15:30:00",
          updated_at: "2025-01-10T15:30:00",

          pti_specific_objective_subtopic: [
            {
              id: 1100,
              name: "Memória de curto prazo",
              id_pti_specific_objectives_topics: 101,
              created_at: "2025-01-10T15:35:00",
              updated_at: "2025-01-10T15:35:00"
            },
            {
              id: 1101,
              name: "Recordação de sequências",
              id_pti_specific_objectives_topics: 101,
              created_at: "2025-01-10T15:35:10",
              updated_at: "2025-01-10T15:35:10"
            }
          ]
        }
      ]
    },

    {
      id: 11,
      name: "Área Socioemocional",
      id_pti: 1,
      created_at: "2025-01-10T15:40:00",
      updated_at: "2025-01-10T15:40:00",

      pti_specific_objectives_topics: [
        {
          id: 200,
          name: "Resolução de Conflitos",
          id_pti_stimulus_area: 11,
          created_at: "2025-01-10T15:45:00",
          updated_at: "2025-01-10T15:45:00",

          pti_specific_objective_subtopic: [
            {
              id: 2000,
              name: "Comunicação assertiva",
              id_pti_specific_objectives_topics: 200,
              created_at: "2025-01-10T15:50:00",
              updated_at: "2025-01-10T15:50:00"
            }
          ]
        }
      ]
    }
  ]
});

const removeStimulusArea = (stimulus_area) => {
  const confirmDelete = confirm("Deseja realmente remover esta area de estímulo?")
  if (!confirmDelete) return;

  const index = pti.value.pti_stimulus_areas.indexOf(stimulus_area)
  if (index > -1) {
    pti.value.pti_stimulus_areas.splice(index, 1)
  }
}

const removeObjectiveTopic = (objectiveTopic) => {
  const confirmDelete = confirm("Deseja realmente remover este tópico?")
  if (!confirmDelete) return;

  let topics = pti.value.pti_stimulus_areas.flatMap(value => value.pti_specific_objectives_topics);
  const indexSelectedTopic = topics.indexOf(objectiveTopic);
  if (indexSelectedTopic > -1) {
    const stimulusArea = pti.value.pti_stimulus_areas.filter(value => value.id === topics[indexSelectedTopic].id_pti_stimulus_area)
    if (stimulusArea.length > 0) {
      const indexToRemove = stimulusArea[0].pti_specific_objectives_topics.indexOf(topics[indexSelectedTopic])
      stimulusArea[0].pti_specific_objectives_topics.splice(indexToRemove, 1)
    }
  }
}

const removeObjectiveSubtopic = (stimulus_area) => {
  const index = pti.value.pti_stimulus_areas.indexOf(stimulus_area)
  if (index > -1) {
    pti.value.pti_stimulus_areas.splice(index, 1)
  }
}

</script>
<template>
  <div class="container">
    <table class="pti-table">
      <thead>
      <tr>
        <th>Áreas de Estimulação</th>
        <th>Objetivos Específicos</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="(item, i) in pti.pti_stimulus_areas">
        <td class="border border-opacity-100 pti-stimulus-area">
          <v-text-field
              v-model="item.name"
              density="comfortable"
              variant="outlined"
              single-line
              class="pr-5"
          >
            <template #label>
              <span class="d-sr-only">Área de estimulação</span>
            </template>
            <template #append-inner>
              <v-icon
                  icon="mdi-close-circle"
                  class="cursor-pointer"
                  @click.stop="removeStimulusArea(item)"
              />
            </template>
          </v-text-field>
        </td>
        <td class="border border-opacity-100 pti-stimulus-topic">
          <table>
            <tr v-for="topic in item.pti_specific_objectives_topics">
              <td>
                <div>
                  <v-text-field
                      v-model="topic.name"
                      density="comfortable"
                      variant="outlined"
                      single-line
                      class="pr-5"
                  >
                    <template #label>
                      <span class="d-sr-only">Objetivo específico</span>
                    </template>
                    <template #append-inner>
                      <v-icon
                          icon="mdi-close-circle"
                          class="cursor-pointer"
                          @click.stop="removeObjectiveTopic(topic)"
                      />
                    </template>
                  </v-text-field>
                  <v-divider class="mb-3 border-opacity-50"/>
                  <ul class="pti-stimulus-subtopic">
                    <li v-for="subtopic in topic.pti_specific_objective_subtopic">
                      <v-text-field
                          v-model="subtopic.name"
                          density="comfortable"
                          variant="outlined"
                          single-line
                          prepend-icon="mdi-format-list-bulleted"
                          class="pr-5"
                      >
                        <template #label>
                          <span class="d-sr-only">Subtópico do objetivo específico</span>
                        </template>
                        <template #append-inner>
                          <v-icon
                              icon="mdi-close-circle"
                              class="cursor-pointer"
                              @click.stop="removeObjectiveSubtopic(item)"
                          />
                        </template>
                      </v-text-field>
                    </li>
                  </ul>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  max-width: 100%;
  margin: 0.5rem 1rem 5rem 1rem
}

.pti-table {
  border: 1px solid var(--color-pti-table-border);
  border-collapse: collapse;
}

.pti-table .pti-stimulus-area {
  padding: 0 0 0 1rem;
  text-align: center;
  width: 40%;
  width: 40%;
}

/* Header ocupando todas as colunas */
.pti-table thead > tr:first-child > th {
  background-color: var(--color-pti-table-header-background);
  font-size: 1.1rem;
  border: 1px solid var(--color-pti-table-border);
  font-weight: bold !important;
}

.pti-table .pti-stimulus-topic {
}

.pti-table .pti-stimulus-topic > table {
  width: 100%;
  border-collapse: collapse;
}

.pti-table .pti-stimulus-topic td {
  padding: 0.5rem 0 0 1rem;
  border: 1px solid var(--color-pti-table-border);
}

.pti-table .pti-stimulus-subtopic {
  list-style: none;
  padding: 0 0 0 1rem;
}
</style>
