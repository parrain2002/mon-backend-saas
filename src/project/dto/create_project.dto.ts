import {IsString, IsNotEmpty} from 'class-validator';
export class CreateProjectDto {
    @IsString() // Indique que le champ doit être une chaine de caractères
    @IsNotEmpty() // Indique que le champ ne doit pas être vide
    name: string;

    @IsString()
    @IsNotEmpty()
    description: string;
}