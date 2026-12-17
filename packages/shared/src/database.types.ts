// Database types in the format produced by `supabase gen types typescript`.
// Regenerate with: npx supabase gen types typescript --project-id <id> > packages/shared/src/database.types.ts
// `database.schema.test.ts` applies the migrations and fails if these columns drift.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      players: {
        Row: {
          id: string
          puuid: string | null
          game_name: string
          tag_line: string
          platform: string
          profile_icon_id: number | null
          summoner_level: number | null
          is_active: boolean
          last_synced_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          puuid?: string | null
          game_name: string
          tag_line: string
          platform?: string
          profile_icon_id?: number | null
          summoner_level?: number | null
          is_active?: boolean
          last_synced_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          puuid?: string | null
          game_name?: string
          tag_line?: string
          platform?: string
          profile_icon_id?: number | null
          summoner_level?: number | null
          is_active?: boolean
          last_synced_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      matches: {
        Row: {
          id: string
          riot_match_id: string
          platform_id: string
          queue_id: number
          game_mode: string
          game_version: string
          game_start_at: string
          game_duration_seconds: number
          is_remake: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          riot_match_id: string
          platform_id: string
          queue_id: number
          game_mode: string
          game_version: string
          game_start_at: string
          game_duration_seconds: number
          is_remake?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          riot_match_id?: string
          platform_id?: string
          queue_id?: number
          game_mode?: string
          game_version?: string
          game_start_at?: string
          game_duration_seconds?: number
          is_remake?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      match_participants: {
        Row: {
          id: string
          match_id: string
          player_id: string | null
          puuid: string
          participant_index: number
          riot_id_game_name: string | null
          riot_id_tag_line: string | null
          champion_id: number
          champion_name: string
          champion_level: number
          team_id: number
          team_position: string
          is_win: boolean
          kills: number
          deaths: number
          assists: number
          total_minions_killed: number
          neutral_minions_killed: number
          gold_earned: number
          total_damage_dealt_to_champions: number
          vision_score: number
          item_ids: number[]
          summoner_spell_ids: number[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          match_id: string
          player_id?: string | null
          puuid: string
          participant_index: number
          riot_id_game_name?: string | null
          riot_id_tag_line?: string | null
          champion_id: number
          champion_name: string
          champion_level: number
          team_id: number
          team_position?: string
          is_win: boolean
          kills: number
          deaths: number
          assists: number
          total_minions_killed: number
          neutral_minions_killed: number
          gold_earned: number
          total_damage_dealt_to_champions: number
          vision_score: number
          item_ids?: number[]
          summoner_spell_ids?: number[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          match_id?: string
          player_id?: string | null
          puuid?: string
          participant_index?: number
          riot_id_game_name?: string | null
          riot_id_tag_line?: string | null
          champion_id?: number
          champion_name?: string
          champion_level?: number
          team_id?: number
          team_position?: string
          is_win?: boolean
          kills?: number
          deaths?: number
          assists?: number
          total_minions_killed?: number
          neutral_minions_killed?: number
          gold_earned?: number
          total_damage_dealt_to_champions?: number
          vision_score?: number
          item_ids?: number[]
          summoner_spell_ids?: number[]
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'match_participants_match_id_fkey'
            columns: ['match_id']
            isOneToOne: false
            referencedRelation: 'matches'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'match_participants_player_id_fkey'
            columns: ['player_id']
            isOneToOne: false
            referencedRelation: 'players'
            referencedColumns: ['id']
          },
        ]
      }
      ranked_snapshots: {
        Row: {
          id: string
          player_id: string
          queue_type: string
          tier: string
          rank: string
          league_points: number
          wins: number
          losses: number
          captured_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          player_id: string
          queue_type: string
          tier: string
          rank: string
          league_points: number
          wins: number
          losses: number
          captured_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          player_id?: string
          queue_type?: string
          tier?: string
          rank?: string
          league_points?: number
          wins?: number
          losses?: number
          captured_at?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'ranked_snapshots_player_id_fkey'
            columns: ['player_id']
            isOneToOne: false
            referencedRelation: 'players'
            referencedColumns: ['id']
          },
        ]
      }
      sync_runs: {
        Row: {
          id: string
          started_at: string
          finished_at: string | null
          status: string
          matches_inserted: number
          error_message: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          started_at?: string
          finished_at?: string | null
          status?: string
          matches_inserted?: number
          error_message?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          started_at?: string
          finished_at?: string | null
          status?: string
          matches_inserted?: number
          error_message?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      player_queue_stats: {
        Row: {
          player_id: string | null
          queue_id: number | null
          games: number | null
          wins: number | null
          kills: number | null
          deaths: number | null
          assists: number | null
          creep_score: number | null
          gold_earned: number | null
          damage_to_champions: number | null
          vision_score: number | null
          duration_seconds: number | null
          last_played_at: string | null
        }
        Relationships: []
      }
      player_champion_stats: {
        Row: {
          player_id: string | null
          queue_id: number | null
          champion_id: number | null
          champion_name: string | null
          games: number | null
          wins: number | null
          kills: number | null
          deaths: number | null
          assists: number | null
          creep_score: number | null
          duration_seconds: number | null
        }
        Relationships: []
      }
      duo_stats: {
        Row: {
          player_id: string | null
          partner_id: string | null
          queue_id: number | null
          games: number | null
          wins: number | null
          last_played_at: string | null
        }
        Relationships: []
      }
      player_current_ranks: {
        Row: {
          player_id: string | null
          queue_type: string | null
          tier: string | null
          rank: string | null
          league_points: number | null
          wins: number | null
          losses: number | null
          captured_at: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      link_participants_to_players: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      ingest_match: {
        Args: { p_match: Json; p_participants: Json }
        Returns: string
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type TableName = keyof Database['public']['Tables']
export type ViewName = keyof Database['public']['Views']
export type TableRow<T extends TableName> = Database['public']['Tables'][T]['Row']
export type TableInsert<T extends TableName> = Database['public']['Tables'][T]['Insert']
export type TableUpdate<T extends TableName> = Database['public']['Tables'][T]['Update']
export type ViewRow<T extends ViewName> = Database['public']['Views'][T]['Row']
