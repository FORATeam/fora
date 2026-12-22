import { z } from '@/lib/zod';
import { CapitalType } from '@/types/api/capital-type';
import { Demographic } from '@/types/api/demographic';
import { FundingType } from '@/types/api/funding-type';
import { DurationGranInvestment } from '@/types/api/grant-duration';
import { Privacy } from '@/types/api/privacy';

const BaseInvestmentZodSchema = z.object({
  project_id: z.uuid({ error: 'Please, select a project' }),
  amount: z.number().positive(),
  year_invested: z.number().positive(),
  initial_funded_year: z.number().positive(),
  areas: z.array(z.string()).min(1, {
    error: 'Please select at least one area',
  }),
  areas_other: z.string().optional(),
  privacy: z.enum(Privacy).default(Privacy.All),
  countries: z.array(z.string()).min(1),
  states: z.array(z.string()).optional(),
});

const GrantSchema = z
  .object({
    grant_duration: z.enum(DurationGranInvestment),
    number_of_grant_years: z.number().positive().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.grant_duration === 'multi_year' && !data.number_of_grant_years) {
      ctx.addIssue({
        code: 'custom',
        message: 'Please provide the number of years',
        path: ['number_of_grant_years'],
      });
    }
  });

const CapitalTypeAndFundingTypeSchema = z
  .object({
    capital_type: z.enum(CapitalType),
    capital_type_other: z.string().optional(),
    funding_type: z.enum(FundingType).optional(),
    funding_type_other: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.capital_type === 'grants' && !data.funding_type) {
      ctx.addIssue({
        code: 'custom',
        message: 'Funding type is mandatory for grants',
        path: ['funding_type'],
      });
    }

    if (data.capital_type === CapitalType.Other && !data.capital_type_other) {
      ctx.addIssue({
        code: 'custom',
        message: 'Please provide a capital',
        path: ['capital_type_other'],
      });
    }

    if (data.funding_type === FundingType.Other && !data.funding_type_other) {
      ctx.addIssue({
        code: 'custom',
        message: 'Please provide a value for other',
        path: ['funding_type_other'],
      });
    }
  });

const FundingSchema = z
  .object({
    funding_type: z.enum(FundingType),
    funding_type_other: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.funding_type === FundingType.Other && !data.funding_type_other) {
      ctx.addIssue({
        code: 'custom',
        message: 'Please provide a value for other',
        path: ['funding_type_other'],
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

const InvestmentZodSchema = BaseInvestmentZodSchema.extend({
  ...FundingSchema.shape,
  ...GrantSchema.shape,
  ...DemographicsSchema.shape,
  ...CapitalTypeAndFundingTypeSchema.shape,
});

const InternalYes = InvestmentZodSchema.extend({
  internal_demographics_collection: z.literal('yes'),
  ...DemographicsSchema.shape,
});

const InternalNo = InvestmentZodSchema.extend({
  internal_demographics_collection: z.literal('no'),
  demographics: z.array(z.string()).optional(),
  demographics_other: z.string().optional(),
});

export const InvestmentSchemaUnion = z.discriminatedUnion('internal_demographics_collection', [
  InternalYes,
  InternalNo,
]);

export type InvestmentSchema = z.infer<typeof InvestmentSchemaUnion>;

export const validator = (formValues: InvestmentSchema) => {
  const validationMap: {
    investment: ReturnType<typeof InvestmentSchemaUnion.safeParse>;
    demographics: ReturnType<typeof DemographicsSchema.safeParse>;
    capitalAndFunding: ReturnType<typeof CapitalTypeAndFundingTypeSchema.safeParse>;
  } = {
    investment: null,
    demographics: null,
    capitalAndFunding: null,
  };

  validationMap.investment = InvestmentSchemaUnion.safeParse(formValues);
  validationMap.capitalAndFunding = CapitalTypeAndFundingTypeSchema.safeParse(formValues);

  Object.keys(validationMap).forEach((key) => {
    if (validationMap[key] === null) {
      delete validationMap[key];
    }
  });

  if (formValues.internal_demographics_collection === 'yes') {
    validationMap.demographics = DemographicsSchema.safeParse(formValues);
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
