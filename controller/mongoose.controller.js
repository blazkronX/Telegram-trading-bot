const botUserModel = require("../models/botusers.model")
const messageIdModel = require("../models/messageId.model")
exports.is_exist_user = async (userId) => {
  try {
    const user = await botUserModel.findOne({ userId })
    if (user) return true;
    else return false;
  } catch (error) {
    console.error('>> ERROR: Is_Exist_User error >> ', error.response?.data || error.message);
    return false;
  }
}

exports.regist_user = async (userId, userName) => {
  try {
    const newUser = new botUserModel({
      userId: userId,
      userName: userName,
      subscribeLevel: false
    })
    await newUser.save()
    return true;
  } catch (error) {
    console.error('>> ERROR: Regist_user error >> ', error.response?.data || error.message);
    return false;
  }
}

exports.accept_terms = async (userId, nowDate) => {
  try {
    const user = await botUserModel.findOne({ userId })
    if (user) {
      user.subscribeLevel = true
      user.acceptTime = nowDate
      await user.save()
      return true;
    } else {
      console.log("User not found.");
      return false;
    }
  } catch (error) {
    console.error('>> ERROR: accept_terms error >> ', error.response?.data || error.message);
    return false;
  }
}

exports.decline_terms = async (userId) => {
  try {
    const user = await botUserModel.findOne({ userId })
    if (user) {
      user.subscribeLevel = false
      await user.save()
      return true;
    } else {
      console.log("User not found.");
      return false;
    }
  } catch (error) {
    console.error('>> ERROR: Decline_terms error >> ', error.response?.data || error.message);
    return false;
  }
}

exports.get_user_info = async (userId) => {
  try {
    const user = await botUserModel.findOne({ userId })
    if (user) {
      return user
    } else {
      console.log("User not found.");
      return false;
    }
  } catch (error) {
    console.error('>> ERROR: get_user_info >> ', error.response?.data || error.message);
    return false;
  }
}

exports.get_all_user_id = async () => {
  try {
    const users = await botUserModel.find()
    if (users) {
      return users
    } else {
      console.log("User not found.");
      return false;
    }
  } catch (error) {
    console.error('>> ERROR: get_all_user_id error >> ', error.response?.data || error.message);
    return false;
  }
}

exports.isRepeated = async (messageId) => {
  try {
    const result = await messageIdModel.find({ messageId })
    if (result.length == 0) {
      return false
    } else {
      return true
    }
  } catch (error) {
    console.error('>> ERROR: isRepeated error >> ', error.response?.data || error.message);
    return false;
  }
}

exports.add_messageId = async (messageId) => {
  try {
    const newMessageId = new messageIdModel({
      messageId: messageId
    })
    await newMessageId.save()
    return true;
  } catch (error) {
    console.error('>> ERROR: add_messageId error >> ', error.response?.data || error.message);
    return false;
  }
}