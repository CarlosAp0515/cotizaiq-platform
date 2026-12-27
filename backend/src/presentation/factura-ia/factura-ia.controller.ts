import {
  Body,
  Controller,
  Inject,
  Post,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { EXTRAER_FACTURA_USE_CASE } from '../../application/factura-ia/proveedor-extraccion-factura.port';
import type { ExtraerFacturaUseCasePort } from '../../application/factura-ia/extraer-factura.usecase.port';
import type { ArchivoFactura } from '../../domain/factura-ia/factura-ia.entity';
import { ExtraerFacturaDto } from './dto/extraer-factura.dto';
import { ExtraccionFacturaResponseDto } from './dto/extraccion-factura-response.dto';

/**
 * Endpoint de extracción asistida de facturas (HU-13).
 *
 * Recibe la factura sintética/anonimizada en Base64 y devuelve la propuesta
 * de renglones o la indicación de continuar con entrada manual. No persiste
 * el archivo ni la propuesta: la confirmación humana es un paso aparte.
 *
 * El contrato asigna este endpoint al rol ADMIN; la protección con
 * `@Roles('ADMIN')` y el guard JWT se activa al integrar HU-01 (PR #32),
 * que introduce ambos guards globales.
 */
@ApiTags('Facturas IA')
@Controller('facturas')
export class FacturaIaController {
  constructor(
    @Inject(EXTRAER_FACTURA_USE_CASE)
    private readonly extraerFactura: ExtraerFacturaUseCasePort,
  ) {}

  @Post('extraer')
  @ApiOperation({
    summary: 'Proponer renglones de una factura anonimizada con IA',
    description:
      'Envía una factura sintética o anonimizada (JPG, PNG, WEBP o PDF hasta 5 MiB) en Base64 y devuelve los renglones propuestos con su confianza. Si el proveedor no está disponible o la respuesta no es utilizable, responde REVISION_MANUAL con un mensaje claro para continuar con la carga manual. Ninguna propuesta se guarda sin confirmación humana.',
  })
  @ApiResponse({
    status: 200,
    description:
      'Propuesta lista para confirmar, o revisión manual con motivo y mensaje',
    type: ExtraccionFacturaResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Cuerpo inválido (nombre, tipo MIME o Base64 ausentes)',
  })
  @ApiResponse({
    status: 422,
    description: 'Archivo vacío, demasiado grande o con tipo no permitido',
  })
  async extraer(
    @Body() body: ExtraerFacturaDto,
  ): Promise<ExtraccionFacturaResponseDto> {
    const archivo: ArchivoFactura = {
      nombre: body.nombre.trim(),
      mimeType: body.mimeType as ArchivoFactura['mimeType'],
      tamanoBytes: Buffer.byteLength(body.contenidoBase64, 'base64'),
      contenidoBase64: body.contenidoBase64,
    };

    const resultado = await this.extraerFactura.ejecutar(archivo);

    if (
      resultado.estado === 'REVISION_MANUAL' &&
      resultado.motivo === 'ARCHIVO_INVALIDO'
    ) {
      throw new UnprocessableEntityException(resultado.mensaje);
    }

    if (resultado.estado === 'REVISION_MANUAL') {
      return {
        estado: resultado.estado,
        requiereConfirmacionManual: true,
        motivo: resultado.motivo,
        mensaje: resultado.mensaje,
      };
    }

    return {
      estado: resultado.estado,
      requiereConfirmacionManual: true,
      propuesta: resultado.propuesta,
    };
  }
}
