import { z } from '@/lib/zod';
import { Demographic } from '@/types/api/demographic';

const ProjectZodSchema = z.object({
  name: z
    .string({
      error: `Name cannot be empty`,
    })
    .min(3, {
      error: `Name must contain at least 3 characters`,
    }),
  website: z
    .url({
      error: `Website must be a valid URL starting with http(s)://`,
    })
    .optional(),
  description: z.string({
    error: `Description cannot be empty`,
  }),
  recipient_legal_status: z.string({
    error: `A legal status must be selected`,
  }),
  logo: z.file().optional(),
  country_id: z.string({
    error: 'A country must be selected',
  }),
  state_id: z.string().optional(),
  city: z.string({
    error: 'City cannot be empty',
  }),
});

const LeadershipDemographicsSchema = z
  .object({
    leadership_demographics: z.array(z.string()).min(1, {
      error: 'Please select at least one demography',
    }),
    leadership_demographics_other: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.leadership_demographics.includes(Demographic.Other) &&
      !data.leadership_demographics_other
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Please provide a value for other',
        path: ['leadership_demographics_other'],
      });
    }
  });

const InternalYes = ProjectZodSchema.extend({
  internal_leadership_demographics_collection: z.literal('yes'),
  ...LeadershipDemographicsSchema.shape,
});

const InternalNo = ProjectZodSchema.extend({
  internal_leadership_demographics_collection: z.literal('no'),
  leadership_demographics: z.array(z.string()).optional(),
  leadership_demographics_other: z.string().optional(),
});

export const ProjectSchemaUnion = z.discriminatedUnion(
  'internal_leadership_demographics_collection',
  [InternalYes, InternalNo],
);

export type ProjectSchema = z.infer<typeof ProjectSchemaUnion>;

export const validator = (formValues: ProjectSchema) => {
  const validationMap: {
    projects: ReturnType<typeof ProjectSchemaUnion.safeParse>;
    demographics: ReturnType<typeof LeadershipDemographicsSchema.safeParse>;
  } = {
    projects: null,
    demographics: null,
  };

  validationMap.projects = ProjectSchemaUnion.safeParse(formValues);

  Object.keys(validationMap).forEach((key) => {
    if (validationMap[key] === null) {
      delete validationMap[key];
    }
  });

  if (formValues.internal_leadership_demographics_collection === 'yes') {
    validationMap.demographics = LeadershipDemographicsSchema.safeParse(formValues);
  }

  if (Object.values(validationMap).every((v) => v.success)) {
    return {};
  }

  return Object.values(validationMap).reduce((acc, validation) => {
    if (!validation.error) {
      return acc;
    }

    return {
      ...acc,
      ...validation.error.format(),
    };
  }, {});
};
