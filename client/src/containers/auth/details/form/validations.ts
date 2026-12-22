import { z } from '@/lib/zod';
import { ApplicationStatus } from '@/types/api/application-status';
import { AreaEnum } from '@/types/api/area';
import { CapitalAcceptances } from '@/types/api/capital-acceptance';
import { CapitalType } from '@/types/api/capital-type';
import { Demographic } from '@/types/api/demographic';
import { FunderLegalStatus } from '@/types/api/funder-legal-status';
import { FunderType } from '@/types/api/funder-type';

const LegalStatusSchema = z
  .object({
    funder_legal_status: z.string({
      error: 'Please select a legal status',
    }),
    funder_legal_status_other: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.funder_legal_status === FunderLegalStatus.Other && !data.funder_legal_status_other) {
      ctx.addIssue({
        code: 'custom',
        message: 'Please provide a value for other',
        path: ['funder_legal_status_other'],
      });
    }
  });

const FunderTypeSchema = z
  .object({
    funder_type: z.enum(FunderType),
    funder_type_other: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.funder_type === FunderType.Other && !data.funder_type_other) {
      ctx.addIssue({
        code: 'custom',
        message: 'Please provide a value for other',
        path: ['funder_type_other'],
      });
    }
  });

const ShowPrimaryEmailTypeSchema = z
  .object({
    show_primary_email: z.union([z.literal('yes'), z.literal('no')]).default('yes'),
    secondary_email_which_can_be_shared: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.show_primary_email === 'no' && !data.secondary_email_which_can_be_shared) {
      ctx.addIssue({
        code: 'custom',
        message: 'A secondary email must be provided',
        path: ['secondary_email_which_can_be_shared'],
      });
    }
  });

const CapitalAcceptancesSchema = z
  .object({
    capital_acceptances: z.array(z.enum(CapitalAcceptances)),
    capital_acceptances_other: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.capital_acceptances.includes(CapitalAcceptances.Other) &&
      !data.capital_acceptances_other
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Please provide a value for other',
        path: ['capital_acceptances_other'],
      });
    }
  });

const CapitalTypeSchema = z
  .object({
    capital_types: z.array(z.enum(CapitalType)),
    capital_types_other: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.capital_types.includes(CapitalType.Other) && !data.capital_types_other) {
      ctx.addIssue({
        code: 'custom',
        message: 'Please provide a value for other',
        path: ['capital_type_other'],
      });
    }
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

const DemographicsSchema = z
  .object({
    demographics: z.array(z.string()).min(1, {
      error: 'Please select at least one demography',
    }),
    demographics_other: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.demographics.includes(Demographic.Other) && !data.demographics_other) {
      ctx.addIssue({
        code: 'custom',
        message: 'Please provide a value for other',
        path: ['demographics_other'],
      });
    }
  });

const AreasSchema = z
  .object({
    areas: z.array(z.string()).min(1, {
      error: 'Please select at least one area',
    }),
    areas_other: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.areas.includes(AreaEnum.Other) && !data.areas_other) {
      ctx.addIssue({
        code: 'custom',
        message: 'Please provide a value for other',
        path: ['areas_other'],
      });
    }
  });

const NetworksSchema = z
  .object({
    internal_networks: z.union([z.literal('yes'), z.literal('no')]).default('yes'),
    networks: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.internal_networks === 'yes' && !data.networks) {
      ctx.addIssue({
        code: 'custom',
        message: 'A network/membership organization must be provided',
        path: ['networks'],
      });
    }
  });

const FunderZodSchema = z
  .object({
    name: z
      .string({
        error: `Name cannot be empty`,
      })
      .min(3, {
        error: `Name must contain at least 3 characters`,
      }),
    date_joined_fora: z.iso.datetime({
      error: 'Date joined cannot be empty',
    }),
    primary_office_country_id: z.string({
      error: 'A country must be selected',
    }),
    primary_office_state_id: z.string().optional(),
    primary_office_city: z.string({
      error: 'City cannot be empty',
    }),
    primary_office_address: z.string().optional(),
    website: z
      .url({
        error: `Website must be a valid URL starting with http(s)://`,
      })
      .optional(),
    description: z.string({
      error: `Description cannot be empty`,
    }),
    logo: z.file().optional(),
    primary_contact_first_name: z.string({
      error: 'First name cannot be empty',
    }),
    primary_contact_last_name: z.string().optional(),
    primary_contact_email: z.email({
      error: 'Email must be a valid email address',
    }),
    primary_contact_phone: z.string().optional(),
    primary_contact_role: z.string().optional(),
    primary_contact_location: z.string().optional(),
    number_staff_employees: z.number().min(1),
    application_status: z.enum(ApplicationStatus),
    new_to_regenerative_ag: z.union([z.literal('yes'), z.literal('no')]).default('yes'),
    spend_down_strategy: z.union([z.literal('yes'), z.literal('no')]).default('yes'),
    countries: z.array(z.string()).min(1),
    states: z.array(z.string()).optional(),
  })
  .extend({
    ...LegalStatusSchema.shape,
    ...FunderTypeSchema.shape,
    ...ShowPrimaryEmailTypeSchema.shape,
    ...CapitalAcceptancesSchema.shape,
    ...LeadershipDemographicsSchema.shape,
    ...CapitalTypeSchema.shape,
    ...AreasSchema.shape,
    ...NetworksSchema.shape,
    ...DemographicsSchema.shape,
  });

export type FunderSchema = z.infer<typeof FunderZodSchema>;

export const validator = (formValues: FunderSchema) => {
  const { success, error } = FunderZodSchema.safeParse(formValues);

  if (success) return {};

  return error.format();
};
