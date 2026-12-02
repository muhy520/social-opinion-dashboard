/**
 * 社交媒体舆情监控看板 - 后端 API 服务
 * Express + MySQL 提供数据接口
 */
import express from 'express'
import mysql from 'mysql2/promise'
import cors from 'cors'

const app = express()
const PORT = 3001

// 中间件
app.use(cors())
app.use(express.json())

// MySQL 连接池配置
const pool = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '123456',
  database: 'social_opinion',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
})

// 测试数据库连接
async function testConnection() {
  try {
    const connection = await pool.getConnection()
    console.log('✓ MySQL 数据库连接成功')
    connection.release()
  } catch (error) {
    console.error('✗ MySQL 数据库连接失败:', error.message)
  }
}

testConnection()

// ============ API 接口 ============

// 1. 获取舆情话题列表（按热度排序）
app.get('/api/topics', async (req, res) => {
  try {
    const { platform, trend, keyword, page = 1, pageSize = 10 } = req.query
    let sql = 'SELECT * FROM opinion_topics WHERE 1=1'
    const params = []

    if (platform) {
      sql += ' AND platform = ?'
      params.push(platform)
    }
    if (trend) {
      sql += ' AND trend = ?'
      params.push(trend)
    }
    if (keyword) {
      sql += ' AND topic_name LIKE ?'
      params.push(`%${keyword}%`)
    }

    sql += ' ORDER BY hot_value DESC'

    // 分页
    const offset = (page - 1) * pageSize
    sql += ' LIMIT ? OFFSET ?'
    params.push(parseInt(pageSize), offset)

    const [rows] = await pool.query(sql, params)

    // 获取总数
    let countSql = 'SELECT COUNT(*) as total FROM opinion_topics WHERE 1=1'
    const countParams = []
    if (platform) {
      countSql += ' AND platform = ?'
      countParams.push(platform)
    }
    if (trend) {
      countSql += ' AND trend = ?'
      countParams.push(trend)
    }
    if (keyword) {
      countSql += ' AND topic_name LIKE ?'
      countParams.push(`%${keyword}%`)
    }
    const [countResult] = await pool.query(countSql, countParams)

    res.json({
      code: 200,
      data: rows,
      total: countResult[0].total,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    })
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message })
  }
})

// 2. 获取话题详情
app.get('/api/topics/:id', async (req, res) => {
  try {
    const { id } = req.params
    const [rows] = await pool.query('SELECT * FROM opinion_topics WHERE id = ?', [id])

    if (rows.length === 0) {
      return res.status(404).json({ code: 404, message: '话题不存在' })
    }

    // 获取该话题的评论
    const [comments] = await pool.query(
      'SELECT * FROM opinion_comments WHERE topic_id = ? ORDER BY like_count DESC LIMIT 20',
      [id]
    )

    // 获取该话题的关键词
    const [keywords] = await pool.query(
      'SELECT * FROM opinion_keywords WHERE topic_id = ? ORDER BY weight DESC LIMIT 30',
      [id]
    )

    // 获取情感趋势
    const [trends] = await pool.query(
      'SELECT * FROM sentiment_trends WHERE topic_id = ? ORDER BY stat_date ASC',
      [id]
    )

    res.json({
      code: 200,
      data: {
        ...rows[0],
        comments,
        keywords,
        trends
      }
    })
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message })
  }
})

// 3. 获取情感趋势（全局或按话题）
app.get('/api/sentiment-trends', async (req, res) => {
  try {
    const { topicId, days = 7 } = req.query
    let sql = `SELECT * FROM sentiment_trends `
    const params = []

    if (topicId) {
      sql += 'WHERE topic_id = ? '
      params.push(topicId)
    } else {
      sql += 'WHERE topic_id IS NULL '
    }

    sql += 'ORDER BY stat_date DESC LIMIT ?'
    params.push(parseInt(days))

    const [rows] = await pool.query(sql, params)

    res.json({
      code: 200,
      data: rows.reverse() // 按日期升序返回
    })
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message })
  }
})

// 4. 获取关键词云数据
app.get('/api/keywords', async (req, res) => {
  try {
    const { topicId, limit = 50 } = req.query
    let sql = `SELECT keyword, weight, sentiment_score FROM opinion_keywords `
    const params = []

    if (topicId) {
      sql += 'WHERE topic_id = ? '
      params.push(topicId)
    } else {
      sql += 'WHERE topic_id IS NULL '
    }

    sql += 'ORDER BY weight DESC LIMIT ?'
    params.push(parseInt(limit))

    const [rows] = await pool.query(sql, params)

    res.json({
      code: 200,
      data: rows
    })
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message })
  }
})

// 5. 获取平台统计数据
app.get('/api/platform-stats', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM platform_stats ORDER BY hot_sum DESC'
    )

    res.json({
      code: 200,
      data: rows
    })
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message })
  }
})

// 6. 获取首页统计概览
app.get('/api/overview', async (req, res) => {
  try {
    // 总话题数
    const [topicCount] = await pool.query('SELECT COUNT(*) as count FROM opinion_topics')

    // 总评论数
    const [commentCount] = await pool.query('SELECT COUNT(*) as count FROM opinion_comments')

    // 总热度
    const [totalHot] = await pool.query('SELECT SUM(hot_value) as total FROM opinion_topics')

    // 情感分布
    const [sentimentDist] = await pool.query(`
      SELECT
        SUM(positive_count) as positive,
        SUM(neutral_count) as neutral,
        SUM(negative_count) as negative
      FROM opinion_topics
    `)

    // 热门趋势话题TOP5
    const [trending] = await pool.query(`
      SELECT topic_name, hot_value, trend, platform
      FROM opinion_topics
      WHERE trend = 'rising'
      ORDER BY hot_value DESC
      LIMIT 5
    `)

    // 最新话题TOP5
    const [latest] = await pool.query(`
      SELECT topic_name, hot_value, trend, platform, publish_time
      FROM opinion_topics
      ORDER BY publish_time DESC
      LIMIT 5
    `)

    res.json({
      code: 200,
      data: {
        totalTopics: topicCount[0].count,
        totalComments: commentCount[0].count,
        totalHot: totalHot[0].total || 0,
        sentimentDistribution: sentimentDist[0],
        trendingTopics: trending,
        latestTopics: latest
      }
    })
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message })
  }
})

// 7. 获取评论列表
app.get('/api/comments', async (req, res) => {
  try {
    const { topicId, sentiment, page = 1, pageSize = 20 } = req.query
    let sql = 'SELECT * FROM opinion_comments WHERE 1=1'
    const params = []

    if (topicId) {
      sql += ' AND topic_id = ?'
      params.push(topicId)
    }
    if (sentiment) {
      sql += ' AND sentiment = ?'
      params.push(sentiment)
    }

    sql += ' ORDER BY publish_time DESC'

    const offset = (page - 1) * pageSize
    sql += ' LIMIT ? OFFSET ?'
    params.push(parseInt(pageSize), offset)

    const [rows] = await pool.query(sql, params)

    res.json({
      code: 200,
      data: rows
    })
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message })
  }
})

// 8. 健康检查
app.get('/api/health', (req, res) => {
  res.json({ code: 200, message: 'OK', timestamp: new Date().toISOString() })
})

// 启动服务器
app.listen(PORT, () => {
  console.log(`========================================`)
  console.log(`  社交媒体舆情监控看板 - 后端服务`)
  console.log(`  API 地址: http://localhost:${PORT}`)
  console.log(`  健康检查: http://localhost:${PORT}/api/health`)
  console.log(`========================================`)
})
