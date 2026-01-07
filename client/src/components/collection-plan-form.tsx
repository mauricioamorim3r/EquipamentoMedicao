import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type PlanoColeta, type PontoMedicao } from "@shared/schema";
import { z } from "zod";
import { useState } from "react";

const formSchema = z.object({
  pontoMedicaoId: z.number().min(1, "Ponto de medição é obrigatório"),
  dataEmbarque: z.string().optional(),
  dataDesembarque: z.string().optional(),
  dataRealEmbarque: z.string().optional(),
  validadoOperacao: z.boolean().default(false),
  validadoLaboratorio: z.boolean().default(false),
  cilindrosDisponiveis: z.boolean().default(false),
  embarqueAgendado: z.boolean().default(false),
  embarqueRealizado: z.boolean().default(false),
  coletaRealizada: z.boolean().default(false),
  resultadoEmitido: z.boolean().default(false),
  observacoes: z.string().optional(),
  status: z.string().default("pendente"),
});

type FormValues = z.infer<typeof formSchema>;

interface CollectionPlanFormProps {
  plan?: PlanoColeta | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CollectionPlanForm({ plan, onClose, onSuccess }: CollectionPlanFormProps) {
  const { toast } = useToast();
  const isEditing = !!plan;
  const [selectedPontoMedicao, setSelectedPontoMedicao] = useState<PontoMedicao | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pontoMedicaoId: plan?.pontoMedicaoId || undefined,
      dataEmbarque: plan?.dataEmbarque || "",
      dataDesembarque: plan?.dataDesembarque || "",
      dataRealEmbarque: plan?.dataRealEmbarque || "",
      validadoOperacao: plan?.validadoOperacao || false,
      validadoLaboratorio: plan?.validadoLaboratorio || false,
      cilindrosDisponiveis: plan?.cilindrosDisponiveis || false,
      embarqueAgendado: plan?.embarqueAgendado || false,
      embarqueRealizado: plan?.embarqueRealizado || false,
      coletaRealizada: plan?.coletaRealizada || false,
      resultadoEmitido: plan?.resultadoEmitido || false,
      observacoes: plan?.observacoes || "",
      status: plan?.status || "pendente",
    },
  });

  const { data: pontosMedicao } = useQuery({
    queryKey: ["/api/pontos-medicao"],
    queryFn: () => api.getPontosMedicao(),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createPlanoColeta(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/planos-coleta"] });
      queryClient.refetchQueries({ queryKey: ["/api/planos-coleta"] });
      toast({
        title: "Sucesso",
        description: "Plano de coleta criado com sucesso",
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar plano de coleta",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      api.updatePlanoColeta(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/planos-coleta"] });
      queryClient.refetchQueries({ queryKey: ["/api/planos-coleta"] });
      toast({
        title: "Sucesso",
        description: "Plano de coleta atualizado com sucesso!",
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao atualizar plano de coleta",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormValues) => {
    if (isEditing && plan) {
      updateMutation.mutate({ id: plan.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Coluna 1: Identificação */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">Identificação</h3>

            <FormField
              control={form.control}
              name="pontoMedicaoId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ponto de Medição *</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      const id = parseInt(value);
                      field.onChange(id);
                      const ponto = pontosMedicao?.find((p: PontoMedicao) => p.id === id);
                      setSelectedPontoMedicao(ponto || null);
                    }}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-measurement-point">
                        <SelectValue placeholder="Selecionar ponto de medição" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {pontosMedicao?.map((ponto: PontoMedicao) => (
                        <SelectItem key={ponto.id} value={ponto.id.toString()}>
                          {ponto.tag} - {ponto.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel>TAG do Ponto de Medição</FormLabel>
              <FormControl>
                <Input
                  value={selectedPontoMedicao?.tag || ""}
                  readOnly
                  disabled
                  placeholder="Selecionado automaticamente"
                  className="bg-muted"
                />
              </FormControl>
            </FormItem>
          </div>

          {/* Coluna 2: Datas e Status */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">Datas e Status</h3>

            <FormField
              control={form.control}
              name="dataEmbarque"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data de Embarque (prevista)</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} type="date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dataDesembarque"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data de Desembarque (prevista)</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} type="date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dataRealEmbarque"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data Real de Embarque</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} type="date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || "pendente"}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="agendado">Agendado</SelectItem>
                      <SelectItem value="coletado">Coletado</SelectItem>
                      <SelectItem value="laboratorio">Laboratório</SelectItem>
                      <SelectItem value="concluido">Concluído</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Observações */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold border-b pb-2">Observações</h3>

          <FormField
            control={form.control}
            name="observacoes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Observações</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    value={field.value || ""}
                    placeholder="Informações adicionais sobre o plano de coleta"
                    rows={4}
                    data-testid="textarea-observations"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            data-testid="button-cancel"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending}
            data-testid="button-save"
          >
            {(createMutation.isPending || updateMutation.isPending)
              ? (isEditing ? "Atualizando..." : "Salvando...")
              : (isEditing ? "Atualizar" : "Criar")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
