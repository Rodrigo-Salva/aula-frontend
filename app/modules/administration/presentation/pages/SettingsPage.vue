<script setup lang="ts">
import { Building2, Save } from '@lucide/vue'
import type { ApiValidationError } from '~/shared/api/contracts'
import type { SchoolSettings } from '../../domain/administration.types'
import { useAdministrationGateway } from '../../application/useAdministrationGateway'
import { useSchoolBrand } from '~/modules/authentication/application/useSchoolBrand'
const { load: loadBrand } = useSchoolBrand()
const administration=useAdministrationGateway();const{show}=useToast();const loading=ref(true);const saving=ref(false);const errors=ref<Record<string,string[]>>({});const logo=ref<File|null>(null)
const form=reactive<SchoolSettings>({name:'',address:'',phone:'',accent:'#176b52',document_policy:'provisional',provisional_days:30,logo_url:null})
onMounted(async()=>{try{Object.assign(form,(await administration.settings()).data)}catch(error){show('No pudimos cargar la configuración',(error as Error).message,'error')}finally{loading.value=false}})
function selectLogo(event:Event){logo.value=(event.target as HTMLInputElement).files?.[0]||null}
async function save(){saving.value=true;errors.value={};const body=new FormData();body.append('name',form.name);body.append('address',form.address||'');body.append('phone',form.phone||'');body.append('accent',form.accent);body.append('document_policy',form.document_policy);body.append('provisional_days',String(form.provisional_days));if(logo.value)body.append('logo',logo.value);try{const response=await administration.updateSettings(body);Object.assign(form,response.data);await loadBrand();show('Configuración guardada','La identidad del colegio fue actualizada.')}catch(error){const apiError=error as ApiValidationError;errors.value=apiError.errors||{};show('Revisa los datos',apiError.message,'error')}finally{saving.value=false}}
</script>

<template><div>
  <AppPageHeader title="Configuración" description="Identidad institucional y política de documentos." />
  <section class="card settings-card"><header class="card-header"><div><h3>Identidad del colegio</h3><p>Estos datos aparecen en el ingreso y en el menú.</p></div><div class="stat-icon"><Building2 :size="22" /></div></header><div class="card-body">
    <div v-if="loading" class="skeleton" style="height:340px" />
    <form v-else @submit.prevent="save"><div class="form-grid"><div class="field field--full"><label>Nombre</label><input v-model.trim="form.name" required><span v-if="errors.name" class="field-error">{{errors.name[0]}}</span></div><div class="field"><label>Dirección</label><input v-model.trim="form.address"></div><div class="field"><label>Teléfono</label><input v-model.trim="form.phone"></div><div class="field"><label>Color institucional</label><input v-model="form.accent" type="color" class="color-input"></div><div class="field"><label>Logo</label><input type="file" accept="image/png,image/jpeg" @change="selectLogo"></div><div class="field"><label>Política documental</label><select v-model="form.document_policy"><option value="provisional">Matrícula provisional</option><option value="block">Bloquear matrícula</option></select></div><div class="field"><label>Días para regularizar</label><input v-model.number="form.provisional_days" type="number" min="1" max="180"></div></div><div class="form-actions"><button class="button" :disabled="saving"><Save :size="18" />{{saving?'Guardando…':'Guardar cambios'}}</button></div></form>
  </div></section>
</div></template>

<style scoped>.settings-card{max-width:820px}.color-input{width:100%;padding:5px}</style>
