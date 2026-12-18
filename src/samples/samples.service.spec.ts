import { NotFoundException } from '@nestjs/common';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { DetectedProperty } from './domain/enums/detected-property.enum';
import { SampleStatus } from './domain/enums/sample-status.enum';
import { Sector } from './domain/enums/sector.enum';
import { SamplesService } from './samples.service';

/**
 * Pruebas unitarias de las operaciones de aplicación del servicio de muestras.
 */
describe('SamplesService', () => {
  let samplesService: SamplesService;

  /**
   * Construye datos válidos para crear una muestra en las pruebas.
   *
   * @param overrides Valores que reemplazan los datos predeterminados.
   * @returns DTO completo de creación.
   */
  function createSampleDto(
    overrides: Partial<CreateSampleDto> = {},
  ): CreateSampleDto {
    return {
      title: 'Muestra de prueba',
      description: 'Muestra utilizada para las pruebas del servicio.',
      status: SampleStatus.Scanning,
      detectedProperties: [DetectedProperty.Organic],
      collectedAt: new Date('2026-10-10T12:00:00.000Z'),
      sector: Sector.AbyssalZone,
      ...overrides,
    };
  }

  beforeEach(() => {
    samplesService = new SamplesService();
  });

  it('lista todas las muestras iniciales', () => {
    expect(samplesService.findAll()).toHaveLength(2);
  });

  it('encuentra una muestra existente por su ID', () => {
    const expectedSample = samplesService.findAll()[0];

    expect(samplesService.findOne(expectedSample.id)).toBe(expectedSample);
  });

  it('lanza NotFoundException si el ID no existe al buscar', () => {
    expect(() => samplesService.findOne('id-inexistente')).toThrow(
      NotFoundException,
    );
  });

  it('crea una muestra con ID único y conserva sus datos y fecha', () => {
    const dto = createSampleDto();
    const initialIds = samplesService.findAll().map(({ id }) => id);
    const createdSample = samplesService.create(dto);

    expect(createdSample.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(initialIds).not.toContain(createdSample.id);
    expect(createdSample).toMatchObject({
      title: dto.title,
      description: dto.description,
      status: dto.status,
      detectedProperties: dto.detectedProperties,
      sector: dto.sector,
    });
    expect(createdSample.collectedAt).toEqual(dto.collectedAt);
    expect(createdSample.collectedAt).toBeInstanceOf(Date);
  });

  it('actualiza parcialmente una muestra y conserva los campos omitidos', () => {
    const existingSample = samplesService.findAll()[0];
    const updateDto: UpdateSampleDto = { title: 'Título actualizado' };

    const updatedSample = samplesService.update(existingSample.id, updateDto);

    expect(updatedSample.title).toBe(updateDto.title);
    expect(updatedSample.description).toBe(existingSample.description);
    expect(updatedSample.status).toBe(existingSample.status);
    expect(updatedSample.collectedAt).toEqual(existingSample.collectedAt);
  });

  it('actualiza una muestra con todos los campos proporcionados', () => {
    const existingSample = samplesService.findAll()[0];
    const collectedAt = new Date('2026-11-11T08:30:00.000Z');
    const updateDto: UpdateSampleDto = {
      title: 'Muestra completamente actualizada',
      description: 'Nueva descripción.',
      status: SampleStatus.Cataloged,
      detectedProperties: [DetectedProperty.Crystalline],
      collectedAt,
      sector: Sector.AlphaSubsurface,
    };

    const updatedSample = samplesService.update(existingSample.id, updateDto);

    expect(updatedSample).toMatchObject({
      ...updateDto,
      id: existingSample.id,
    });
    expect(updatedSample.collectedAt).toEqual(collectedAt);
  });

  it('lanza NotFoundException si el ID no existe al actualizar', () => {
    expect(() =>
      samplesService.update('id-inexistente', { title: 'No existe' }),
    ).toThrow(NotFoundException);
  });

  it('elimina una muestra existente', () => {
    const existingSample = samplesService.findAll()[0];

    samplesService.remove(existingSample.id);

    expect(samplesService.findAll()).toHaveLength(1);
    expect(() => samplesService.findOne(existingSample.id)).toThrow(
      NotFoundException,
    );
  });

  it('lanza NotFoundException si el ID no existe al eliminar', () => {
    expect(() => samplesService.remove('id-inexistente')).toThrow(
      NotFoundException,
    );
  });
});
