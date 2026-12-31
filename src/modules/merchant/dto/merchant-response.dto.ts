import { ApiProperty } from '@nestjs/swagger';

export class MerchantProfileDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  apiKey: string;

  @ApiProperty({ required: false })
  webhookUrl?: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;
}

/** Returned once, when the merchant is created. */
export class MerchantResponseDto extends MerchantProfileDto {
  @ApiProperty()
  secretKey: string;
}

export class MerchantCredentialsDto {
  @ApiProperty()
  apiKey: string;

  @ApiProperty()
  secretKey: string;
}
