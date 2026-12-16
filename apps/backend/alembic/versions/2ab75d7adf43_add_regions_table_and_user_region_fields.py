"""Add regions table and user region fields

Revision ID: 2ab75d7adf43
Revises: 22e446f3f430
Create Date: 2026-12-16 21:12:15.553440

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '2ab75d7adf43'
down_revision: Union[str, Sequence[str], None] = '22e446f3f430'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


REGIONS_DATA = [
    {"name": "Auvergne-Rhône-Alpes", "slug": "auvergne-rhone-alpes", "code": "84"},
    {"name": "Bourgogne-Franche-Comté", "slug": "bourgogne-franche-comte", "code": "27"},
    {"name": "Bretagne", "slug": "bretagne", "code": "53"},
    {"name": "Centre-Val de Loire", "slug": "centre-val-de-loire", "code": "24"},
    {"name": "Corse", "slug": "corse", "code": "94"},
    {"name": "Grand Est", "slug": "grand-est", "code": "44"},
    {"name": "Hauts-de-France", "slug": "hauts-de-france", "code": "32"},
    {"name": "Île-de-France", "slug": "ile-de-france", "code": "11"},
    {"name": "Normandie", "slug": "normandie", "code": "28"},
    {"name": "Nouvelle-Aquitaine", "slug": "nouvelle-aquitaine", "code": "75"},
    {"name": "Occitanie", "slug": "occitanie", "code": "76"},
    {"name": "Pays de la Loire", "slug": "pays-de-la-loire", "code": "52"},
    {"name": "Provence-Alpes-Côte d'Azur", "slug": "provence-alpes-cote-d-azur", "code": "93"},
]


def upgrade() -> None:
    """Upgrade schema."""
    # 1. Création de la table regions (référentiel immuable)
    op.create_table(
        'regions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('slug', sa.String(length=100), nullable=False),
        sa.Column('code', sa.String(length=10), nullable=False),
        sa.Column(
            'created_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('(CURRENT_TIMESTAMP)'),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('code'),
        sa.UniqueConstraint('name'),
        sa.UniqueConstraint('slug'),
    )
    op.create_index(op.f('ix_regions_id'), 'regions', ['id'], unique=False)

    # 2. Seed des 13 régions (données de référence, immuables)
    regions_table = sa.table(
        "regions",
        sa.column("name", sa.String),
        sa.column("slug", sa.String),
        sa.column("code", sa.String),
    )
    op.bulk_insert(regions_table, REGIONS_DATA)

    # 3. Ajout des colonnes sur users + FK + index (batch mode pour SQLite)
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.add_column(sa.Column('region_id', sa.Integer(), nullable=True))
        batch_op.add_column(sa.Column('admin_region_id', sa.Integer(), nullable=True))
        batch_op.create_index(
            batch_op.f('ix_users_region_id'), ['region_id'], unique=False
        )
        batch_op.create_index(
            batch_op.f('ix_users_admin_region_id'), ['admin_region_id'], unique=False
        )
        batch_op.create_index(
            'uq_users_admin_region_id',
            ['admin_region_id'],
            unique=True,
            sqlite_where=sa.text('admin_region_id IS NOT NULL'),
            postgresql_where=sa.text('admin_region_id IS NOT NULL'),
        )
        batch_op.create_foreign_key(
            'fk_users_region_id',
            'regions',
            ['region_id'],
            ['id'],
            ondelete='SET NULL',
        )
        batch_op.create_foreign_key(
            'fk_users_admin_region_id',
            'regions',
            ['admin_region_id'],
            ['id'],
            ondelete='SET NULL',
        )


def downgrade() -> None:
    """Downgrade schema."""
    # 1. Retrait des colonnes + FK + index sur users (batch mode pour SQLite)
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.drop_constraint('fk_users_admin_region_id', type_='foreignkey')
        batch_op.drop_constraint('fk_users_region_id', type_='foreignkey')
        batch_op.drop_index('uq_users_admin_region_id')
        batch_op.drop_index(batch_op.f('ix_users_admin_region_id'))
        batch_op.drop_index(batch_op.f('ix_users_region_id'))
        batch_op.drop_column('admin_region_id')
        batch_op.drop_column('region_id')

    # 2. Suppression de la table regions (les 13 lignes partent avec)
    op.drop_index(op.f('ix_regions_id'), table_name='regions')
    op.drop_table('regions')